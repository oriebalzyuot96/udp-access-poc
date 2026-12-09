import { AidKind } from '../../layout/enums/aid-kind.enum';
import { useMemo, useState } from 'react';
import { HttpMethod } from '../../../core/http/enums/http-method.enum';
import { LatencyProfile } from '../../../core/http/enums/latency-profile.enum';
import { SimulatedFault } from '../../../core/http/enums/simulated-fault.enum';
import { useApiQuery } from '../../../core/http/hooks/use-api-query.hook';
import { useHttp } from '../../../core/http/providers/HttpProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import {
  IconName,
  UiButton,
  UiButtonVariant,
  UiInlineAlert,
  UiInput,
  UiLoader,
  UiLoaderMode,
  UiSection,
  UiSegmented,
  UiSelect,
  UiTag,
  UiTextarea,
  UiTone,
} from '../../../shared/ui';
import { Page, PageSplit } from '../../layout/components/Page';
import { BEARER_LABEL, FAULT_LABEL, GROUP_LABEL, LATENCY_LABEL, SESSION_TOKEN_PLACEHOLDER } from '../constants/api-console.constants';
import { BearerChoice } from '../enums/bearer-choice.enum';
import type { EndpointPreset } from '../interfaces/endpoint-preset.interface';
import type { RequestDraft } from '../interfaces/request-draft.interface';
import '../styles/api-console.scss';
import { ApiLogTable } from './ApiLogTable';
import { ApiResultPanel } from './ApiResultPanel';
import { TokenPanel } from './TokenPanel';

const draftOf = (preset: EndpointPreset): RequestDraft => ({
  path: preset.path,
  body: preset.body === null ? '' : JSON.stringify(preset.body, null, 2),
});

/**
 * Call the simulated services the way the portal does: through the one HTTP client, its interceptors
 * and its toasts. Inject faults to watch the token refresh, the error toasts and the retry.
 */
export function ApiConsolePage() {
  const { t, local } = useI18n();
  const { client, log, fault, setFault, latency, setLatency, accessToken } = useHttp();
  const presets = useApiQuery<EndpointPreset[]>('/api/endpoints');
  const [presetId, setPresetId] = useState('');
  const [drafts, setDrafts] = useState<Record<string, RequestDraft>>({});
  const [bearer, setBearer] = useState(BearerChoice.Session);
  const [returned, setReturned] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sentAt, setSentAt] = useState<string | null>(null);

  const list = presets.data ?? [];
  const preset = list.find((p) => p.id === presetId) ?? list[0];
  const draft = preset ? (drafts[preset.id] ?? draftOf(preset)) : null;
  const hasBody = preset?.method !== HttpMethod.Get;

  const parsed = useMemo((): { ok: true; value: unknown } | { ok: false } => {
    if (!draft || !hasBody || !draft.body.trim()) return { ok: true, value: undefined };
    try {
      return { ok: true, value: JSON.parse(draft.body.replaceAll(SESSION_TOKEN_PLACEHOLDER, accessToken ?? '')) };
    } catch {
      return { ok: false };
    }
  }, [draft, hasBody, accessToken]);

  const result = sentAt && draft ? log.find((e) => e.at >= sentAt && e.request.url === draft.path) ?? null : null;

  if (presets.loading) return <UiLoader mode={UiLoaderMode.Inline} label={t('loader.page')} />;
  if (!preset || !draft) return <UiInlineAlert tone={UiTone.Danger}>{t('api.noEndpoints')}</UiInlineAlert>;

  const edit = (patch: Partial<RequestDraft>) => setDrafts((all) => ({ ...all, [preset.id]: { ...draft, ...patch } }));

  const send = async () => {
    if (!parsed.ok) return;
    setSending(true);
    setSentAt(new Date().toISOString());
    try {
      const response = await client.request<{ access_token?: unknown }>({
        method: preset.method,
        url: draft.path,
        body: parsed.value,
        meta: {
          anonymous: preset.anonymous || bearer === BearerChoice.None,
          bearer: bearer === BearerChoice.Returned && returned ? returned : undefined,
          successKey: 'api.sent',
        },
      });
      const token = response.body?.access_token;
      if (typeof token === 'string') setReturned(token);
    } catch {
      // The toast interceptor has told the person; the result panel shows the details.
    } finally {
      setSending(false);
    }
  };

  const bearerOptions = [BearerChoice.Session, ...(returned ? [BearerChoice.Returned] : []), BearerChoice.None].map((value) => ({ value, label: t(BEARER_LABEL[value]) }));

  return (
    <Page aid={AidKind.Reviewer} title={t('api.title')} lead={t('api.lead')} source="SRS-SS-IAMAUTH 5.7 · 10.3–10.6 · SRS-SS-AUTHZ 5.4">
      <PageSplit>
        <div className="u-stack">
          <UiSection title={t('api.request')} icon={IconName.Link} card>
            <UiSelect
              label={t('api.endpoint')}
              value={preset.id}
              onChange={setPresetId}
              options={list.map((p) => ({ value: p.id, label: `${t(GROUP_LABEL[p.group])} · ${local(p.title)}`, hint: `${p.method} ${p.path}` }))}
            />
            <p className="api-note">
              {local(preset.note)} <UiTag>{preset.srs}</UiTag>
            </p>
            <div className="api-line">
              <span className={`api-method api-method--${preset.method.toLowerCase()}`}>{preset.method}</span>
              <UiInput label={t('api.path')} placeholder={t('ph.apiPath')} value={draft.path} onChange={(path) => edit({ path })} dir="ltr" lang="en" />
            </div>
            {hasBody && (
              <UiTextarea
                label={t('api.body')} placeholder={t('ph.apiBody')}
                hint={draft.body.includes(SESSION_TOKEN_PLACEHOLDER) ? t('api.bodyPlaceholder') : undefined}
                value={draft.body}
                onChange={(body) => edit({ body })}
                error={parsed.ok ? null : t('api.bodyInvalid')}
                rows={8}
                code
              />
            )}
            {!preset.anonymous && (
              <>
                <span className="ui-field__label" aria-hidden="true">{t('api.bearer')}</span>
                <UiSegmented label={t('api.bearer')} value={bearer} onChange={setBearer} options={bearerOptions} />
              </>
            )}
            <div className="u-cluster">
              <UiButton icon={IconName.ArrowEnd} onClick={send} disabled={sending || !parsed.ok}>
                {sending ? t('api.sending') : t('api.send')}
              </UiButton>
              <UiButton variant={UiButtonVariant.Ghost} onClick={() => edit(draftOf(preset))}>{t('api.reset')}</UiButton>
            </div>
          </UiSection>

          <UiSection title={t('api.simulate')} icon={IconName.Flask} lead={t('api.simulateLead')} card>
            <UiSelect
              label={t('api.fault')}
              value={fault}
              onChange={(v) => setFault(v as SimulatedFault)}
              options={Object.values(SimulatedFault).map((f) => ({ value: f, label: t(FAULT_LABEL[f]) }))}
            />
            <span className="ui-field__label" aria-hidden="true">{t('api.latency')}</span>
            <UiSegmented
              label={t('api.latency')}
              value={latency}
              onChange={setLatency}
              options={Object.values(LatencyProfile).map((l) => ({ value: l, label: t(LATENCY_LABEL[l]) }))}
            />
          </UiSection>

          <TokenPanel />
        </div>

        <ApiResultPanel entry={result} sending={sending} returned={returned} onUseReturned={() => setBearer(BearerChoice.Returned)} />
      </PageSplit>

      <ApiLogTable />
    </Page>
  );
}
