import { useCallback, useMemo } from 'react';
import { useAccessStore } from '../../data/providers/AccessStoreProvider';
import { useI18n } from '../../i18n/providers/I18nProvider';
import type { LocalText } from '../../i18n/interfaces/local-text.interface';
import type { MessageAudience } from '../enums/message-audience.enum';
import type { Decision } from '../interfaces/decision.interface';
import type { DecisionFailure } from '../interfaces/decision-failure.interface';
import type { UserMessageDeps } from '../interfaces/user-message-deps.interface';
import { reasonMessage } from '../utils/reason-message.util';
import { userMessage } from '../utils/user-message.util';

const NONE: Readonly<Record<string, LocalText>> = {};

/**
 * The AS-DEC-15 message catalogue bound to the current language and data:
 * forDecision(decision, audience) and forFailure(failure, audience) give the one text a person sees.
 * extraPolicyMessages lets the simulator's what-if use a draft policy's own message (by policy id).
 */
export function useUserMessage(extraPolicyMessages: Readonly<Record<string, LocalText>> = NONE) {
  const { t, local } = useI18n();
  const { data, sel } = useAccessStore();
  const deps = useMemo<UserMessageDeps>(
    () => ({
      t,
      local,
      roleName: (id) => sel.findRole(id)?.name,
      policyMessage: (id) => extraPolicyMessages[id] ?? data.policies.find((p) => p.id === id)?.message,
    }),
    [t, local, sel, data.policies, extraPolicyMessages],
  );
  return {
    forDecision: useCallback((decision: Decision, audience: MessageAudience) => userMessage(decision, audience, deps), [deps]),
    forFailure: useCallback((failure: DecisionFailure, audience: MessageAudience) => reasonMessage(failure, audience, deps), [deps]),
  };
}
