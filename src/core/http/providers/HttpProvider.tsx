import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useToast } from '../../../shared/ui';
import { useDecide } from '../../authz/hooks/access.hooks';
import { DecideMode } from '../../authz/enums/decide-mode.enum';
import type { Decision } from '../../authz/interfaces/decision.interface';
import type { DecisionInput } from '../../authz/interfaces/decision-input.interface';
import { denialReference } from '../../authz/utils/denial-reference.util';
import { AuditKind } from '../../data/enums/audit-kind.enum';
import { ReasonCode } from '../../data/enums/reason-code.enum';
import { StepResult } from '../../data/enums/step-result.enum';
import { StoreAction } from '../../data/enums/store-action.enum';
import { useUserMessage } from '../../authz/hooks/use-user-message.hook';
import { useAccessStore } from '../../data/providers/AccessStoreProvider';
import { useI18n } from '../../i18n/providers/I18nProvider';
import { useSession } from '../../session/providers/SessionProvider';
import { API_LOG_LIMIT } from '../constants/http.constants';
import { GrantType } from '../enums/grant-type.enum';
import { LatencyProfile } from '../enums/latency-profile.enum';
import { SimulatedFault } from '../enums/simulated-fault.enum';
import { actingForInterceptor } from '../interceptors/acting-for.interceptor';
import { authInterceptor } from '../interceptors/auth.interceptor';
import { correlationInterceptor } from '../interceptors/correlation.interceptor';
import { faultInterceptor } from '../interceptors/fault.interceptor';
import { languageInterceptor } from '../interceptors/language.interceptor';
import { toastInterceptor } from '../interceptors/toast.interceptor';
import type { HttpClient } from '../interfaces/http-client.interface';
import type { HttpLogEntry } from '../interfaces/http-log-entry.interface';
import type { HttpValue } from '../interfaces/http-value.interface';
import type { TokenSet } from '../interfaces/token-set.interface';
import type { HeldTokens } from '../interfaces/held-tokens.interface';
import { createHttpClient } from '../services/http-client.service';
import { createMockBackend } from '../services/mock-backend.service';
import { decodeToken, encodeToken, randomId } from '../services/token.service';

const HttpContext = createContext<HttpValue | null>(null);

/**
 * Builds the one HTTP client of the app: interceptors in Angular order, the simulated backend as the
 * transport, and the token keeper the BFF would be. Sits inside the toast, session and data providers.
 */
export function HttpProvider({ children }: { children: ReactNode }) {
  const { t, lang } = useI18n();
  const { notify } = useToast();
  const { person, actingFor } = useSession();
  const { data, sel, settings, dispatch } = useAccessStore();
  const decideRaw = useDecide();
  // AS-AUD-03 / FR-CH-04: every denied service decision is audited with its reason and reference; a request outside
  // the portal’s group is also recorded as a security event.
  const decide = useCallback((input: DecisionInput): Decision => {
    const decision = decideRaw(input);
    const failed = decision.steps.find((s) => s.result === StepResult.Fail);
    // FRS-UDP-UM V1.0 UM-FR-068: authentication failure, authorization refusal and temporary unavailability are recorded apart.
    if (input.mode === DecideMode.Service && !input.quiet && decision.unavailable) {
      dispatch({ type: StoreAction.Audit, event: { at: new Date().toISOString(), actorId: input.person.id, subject: input.permissionKey, actedFor: input.actingFor ?? undefined, kind: AuditKind.AccessDecisionUnavailable, detail: input.record.id } });
    }
    if (input.mode === DecideMode.Service && !input.quiet && !decision.allowed && !decision.unavailable && failed?.reason) {
      const event = { at: new Date().toISOString(), actorId: input.person.id, subject: input.permissionKey, actedFor: input.actingFor ?? undefined, correlationId: denialReference(decision) };
      const authFailure = failed.reason === ReasonCode.TokenInvalid || failed.reason === ReasonCode.StepUpRequired || failed.reason === ReasonCode.UpgradeRequired;
      dispatch({ type: StoreAction.Audit, event: { ...event, kind: authFailure ? AuditKind.AuthenticationFailed : AuditKind.AccessDecisionDenied, detail: `${failed.reason} · ${input.record.id}` } });
      if (failed.reason === ReasonCode.ChannelNotAllowed) dispatch({ type: StoreAction.Audit, event: { ...event, kind: AuditKind.SecurityChannel, detail: failed.evidence.join(' ') } });
    }
    return decision;
  }, [decideRaw, dispatch]);
  const messages = useUserMessage();
  const [fault, setFault] = useState(SimulatedFault.None);
  const [latency, setLatency] = useState<LatencyProfile>(settings.api?.defaultLatency ?? LatencyProfile.Normal);
  const [log, setLog] = useState<HttpLogEntry[]>([]);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  // The client is built once; it reads the latest values through this ref.
  const live = useRef({ t, notify, lang, person, actingFor, data, sel, settings, decide, fault, latency, messages });
  useLayoutEffect(() => {
    live.current = { t, notify, lang, person, actingFor, data, sel, settings, decide, fault, latency, messages };
  });

  const held = useRef<HeldTokens | null>(null);
  const pending = useRef<Promise<string | null> | null>(null);

  const keep = useCallback((personId: string, set: TokenSet) => {
    held.current = { personId, access: set.access_token, refresh: set.refresh_token ?? held.current?.refresh ?? null };
    setAccessToken(set.access_token);
  }, []);

  const client = useMemo<HttpClient>(() => {
    let self: HttpClient;
    const tokens = {
      getAccessToken: async (): Promise<string | null> => {
        const who = live.current.person;
        if (!who) return null;
        if (held.current?.personId === who.id) return held.current.access;
        pending.current ??= self
          .post<TokenSet>(
            '/oauth2/token',
            { grant_type: GrantType.AuthorizationCode, subject: who.id, code_verifier: randomId('pkce'), code_challenge_method: 'S256', redirect_uri: '/signin-oidc' },
            { anonymous: true, silent: true },
          )
          .then((r) => {
            keep(who.id, r.body);
            return r.body.access_token;
          })
          .catch(() => null)
          .finally(() => {
            pending.current = null;
          });
        return pending.current;
      },
      refresh: async (): Promise<boolean> => {
        const current = held.current;
        if (!current?.refresh) return false;
        try {
          const r = await self.post<TokenSet>('/oauth2/token', { grant_type: GrantType.RefreshToken, refresh_token: current.refresh }, { anonymous: true, silent: true });
          keep(current.personId, r.body);
          return true;
        } catch {
          held.current = null;
          setAccessToken(null);
          return false;
        }
      },
    };

    const chain = [
      toastInterceptor({
        notify: (text, tone) => live.current.notify(text, tone),
        t: (key, params) => live.current.t(key, params),
        failureMessage: (failure, audience) => live.current.messages.forFailure(failure, audience),
      }),
      correlationInterceptor,
      languageInterceptor(() => live.current.lang),
      actingForInterceptor(() => live.current.actingFor),
      faultInterceptor(() => live.current.fault),
      authInterceptor(tokens),
    ];

    self = createHttpClient({
      transport: createMockBackend(() => live.current),
      interceptors: () => chain,
      onLog: (entry) => setLog((list) => [entry, ...list].slice(0, API_LOG_LIMIT)),
    });
    return self;
  }, [keep]);

  // A different person, or sign-out: the old refresh token is revoked and nothing is carried over.
  useEffect(() => {
    const current = held.current;
    if (!current || current.personId === person?.id) return;
    held.current = null;
    setAccessToken(null);
    if (current.refresh) client.post('/oauth2/revoke', { token: current.refresh }, { anonymous: true, silent: true }).catch(() => undefined);
  }, [person?.id, client]);

  const expireToken = useCallback(() => {
    const current = held.current;
    const claims = decodeToken(current?.access);
    if (!current || !claims) return;
    const access = encodeToken({ ...claims, exp: Math.floor(Date.now() / 1000) - 1 });
    held.current = { ...current, access };
    setAccessToken(access);
  }, []);

  const clearLog = useCallback(() => setLog([]), []);
  const claims = useMemo(() => decodeToken(accessToken), [accessToken]);

  const value = useMemo<HttpValue>(
    () => ({ client, log, clearLog, fault, setFault, latency, setLatency, claims, accessToken, expireToken }),
    [client, log, clearLog, fault, latency, claims, accessToken, expireToken],
  );

  return <HttpContext.Provider value={value}>{children}</HttpContext.Provider>;
}

export function useHttp(): HttpValue {
  const value = useContext(HttpContext);
  if (!value) throw new Error('useHttp needs HttpProvider');
  return value;
}
