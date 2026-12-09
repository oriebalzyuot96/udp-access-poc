import { useMemo } from 'react';
import { useDecide } from '../../../core/authz/hooks/access.hooks';
import { useUserMessage } from '../../../core/authz/hooks/use-user-message.hook';
import { DecideMode } from '../../../core/authz/enums/decide-mode.enum';
import { MessageAudience } from '../../../core/authz/enums/message-audience.enum';
import { OwnerKind } from '../../../core/data/enums/owner-kind.enum';
import { Portal } from '../../../core/data/enums/portal.enum';
import { ReasonCode } from '../../../core/data/enums/reason-code.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiEmptyState, UiInlineAlert, UiRowList, UiSection, UiTag, UiTone } from '../../../shared/ui';
import type { DelegationCase } from '../interfaces/delegation-case.interface';

/** B-17 "what the representative sees": the tasks of the mapped platform role and the establishment's records they can open now. */
export function DelegationWhatTheySee({ delegation }: { delegation: DelegationCase }) {
  const { t, local } = useI18n();
  const { data, sel } = useAccessStore();
  const decideFor = useDecide();
  const messages = useUserMessage();
  const person = sel.findPerson(delegation.personId);
  const usable = Boolean(sel.activeDelegation(delegation.personId, delegation.establishmentId));
  const role = sel.findRole(delegation.roleId);
  const published = sel.publishedRole(delegation.roleId);

  const visible = useMemo(() => {
    if (!person || !usable) return [];
    return data.records
      .filter((r) => r.ownerKind === OwnerKind.Establishment && r.ownerId === delegation.establishmentId)
      .map((record) => ({
        record,
        decision: decideFor({ person, permissionKey: `${record.resource}:read`, record, portal: Portal.Public, actingFor: delegation.establishmentId, staleInputs: false, mode: DecideMode.Service }),
      }))
      .filter((x) => x.decision.allowed);
  }, [person, usable, data.records, delegation.establishmentId, decideFor]);

  if (!usable) {
    return (
      <div className="u-stack">
        <UiInlineAlert tone={UiTone.Warning}>{t('delegations.sees.none')}</UiInlineAlert>
        <p>{t('delegations.sees.message')}</p>
        <blockquote className="simulator__quote">{messages.forFailure({ reason: ReasonCode.EstablishmentNotDelegated }, MessageAudience.Customer)}</blockquote>
      </div>
    );
  }

  return (
    <div className="u-stack">
      <UiSection title={t('delegations.sees.tasks')} icon={IconName.Clipboard} lead={role ? t('delegations.sees.tasksLead', { role: local(role.name) }) : undefined}>
        {!published ? (
          <UiInlineAlert tone={UiTone.Warning}>{t('delegations.roleMissing')}</UiInlineAlert>
        ) : (
          <UiRowList
            rows={published.tasks.map((id) => {
              const task = sel.findTask(id);
              return { id, icon: IconName.Check, title: task ? local(task.name) : id };
            })}
          />
        )}
      </UiSection>
      <UiSection title={t('delegations.sees.records')} icon={IconName.Layers} lead={t('delegations.sees.recordsLead')}>
        {visible.length === 0 ? (
          <UiEmptyState icon={IconName.Inbox} text={t('delegations.sees.noRecords')} />
        ) : (
          <UiRowList
            rows={visible.map(({ record, decision }) => ({
              id: record.id,
              icon: IconName.Layers,
              title: local(record.title),
              meta: decision.masked.length ? t('delegations.sees.masked', { count: decision.masked.length }) : undefined,
              end: <UiTag>{record.id}</UiTag>,
            }))}
          />
        )}
      </UiSection>
    </div>
  );
}
