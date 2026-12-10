import { useState } from 'react';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { ResourceFormerOwner } from './ResourceFormerOwner';
import { IconName, UiBadge, UiButton, UiDropdown, UiInlineAlert, UiKeyValue, UiSection, UiTone, useToast } from '../../../shared/ui';

enum TransferStep { Draft, Waiting, Done }

/**
 * AS-OWN-05: a change of owner is its own business operation, with its own permission (ah:farm:transfer) and approval.
 * Once approved, the records that inherit ownership from the farm follow the new owner. The rules are proposed until the
 * ADAFSA business owners confirm them (AS-Q-13). What the former owner keeps follows FRS-UDP-UM V1.0 UM-FR-045 (ResourceFormerOwner).
 */
export function ResourceFarmTransfer() {
  const { t, local } = useI18n();
  const { data, sel, dispatch } = useAccessStore();
  const { person: me } = useSession();
  const { can } = usePermission();
  const { notify } = useToast();
  const [farmId, setFarmId] = useState('');
  const [toId, setToId] = useState('');
  const [step, setStep] = useState(TransferStep.Draft);
  const [submittedBy, setSubmittedBy] = useState<string | null>(null);
  const [formerOwner, setFormerOwner] = useState('');

  const farms = data.records.filter((r) => r.resource === 'ah:farm');
  const farm = farms.find((f) => f.id === farmId);
  const owners = [
    ...data.people.filter((p) => p.population === UserPopulation.Customer).map((p) => ({ value: p.id, label: local(p.name) })),
    ...data.establishments.map((e) => ({ value: e.id, label: local(e.name) })),
  ];
  const ownerName = (id: string): string => { const p = sel.findPerson(id); if (p) return local(p.name); const e = sel.findEstablishment(id); return e ? local(e.name) : id; };
  const following = farm ? data.records.filter((r) => r.id !== farm.id && local(r.title).includes(farm.id)) : [];
  const mayApprove = can(PageKey.AdminApprovals, ActionType.Approve);

  const audit = (kind: AuditKind, detail: string): void => {
    if (me && farm) dispatch({ type: StoreAction.Audit, event: { at: new Date().toISOString(), kind, actorId: me.id, subject: farm.id, detail } });
  };
  const submit = (): void => { if (!farm || !toId || toId === farm.ownerId) return; setStep(TransferStep.Waiting); setSubmittedBy(me?.id ?? null); audit(AuditKind.FarmTransferRequested, `${farm.ownerId} → ${toId}`); notify(t('transfer.sent'), UiTone.Success); };
  const approve = (): void => { setFormerOwner(farm?.ownerId ?? ''); setStep(TransferStep.Done); audit(AuditKind.FarmTransferApproved, `${farm?.ownerId ?? ''} → ${toId}`); notify(t('transfer.approvedNow'), UiTone.Success); };

  return (
    <UiSection card icon={IconName.Rotate} title={t('transfer.title')} lead={t('transfer.lead')}>
      <UiInlineAlert>{t('transfer.proposed')}</UiInlineAlert>
      <div className="u-stack">
        <UiDropdown label={t('transfer.farm')} value={farmId} onChange={(v) => { setFarmId(v); setStep(TransferStep.Draft); }} emptyLabel={t('transfer.farmPick')} options={farms.map((f) => ({ value: f.id, label: `${f.id} · ${local(f.title)}`, hint: ownerName(f.ownerId) }))} />
        <UiDropdown label={t('transfer.to')} value={toId} onChange={(v) => { setToId(v); setStep(TransferStep.Draft); }} emptyLabel={t('transfer.toPick')} options={owners.filter((o) => o.value !== farm?.ownerId)} />
        {farm && toId && (
          <UiKeyValue
            items={[
              { id: 'from', label: t('transfer.from'), value: ownerName(farm.ownerId) },
              { id: 'to', label: t('transfer.newOwner'), value: ownerName(toId) },
              { id: 'perm', label: t('transfer.permission'), value: 'ah:farm:transfer' },
              { id: 'approval', label: t('transfer.approval'), value: t('transfer.approvalBy') },
              { id: 'follow', label: t('transfer.follow'), value: following.length ? following.map((r) => r.id).join(t('common.listSeparator')) : t('transfer.followNone') },
              { id: 'former', label: t('transfer.former'), value: t('transfer.formerRule') },
              {
                id: 'state', label: t('transfer.state'),
                value: step === TransferStep.Done ? <UiBadge tone={UiTone.Success}>{t('transfer.done')}</UiBadge> : step === TransferStep.Waiting ? <UiBadge tone={UiTone.Warning}>{t('transfer.waiting')}</UiBadge> : <UiBadge>{t('transfer.draft')}</UiBadge>,
              },
            ]}
          />
        )}
        <div className="u-cluster">
          {step === TransferStep.Draft && <UiButton icon={IconName.Send} onClick={submit}>{t('transfer.submit')}</UiButton>}
          {step === TransferStep.Waiting && mayApprove && me?.id !== submittedBy && <UiButton icon={IconName.Check} onClick={approve}>{t('transfer.approve')}</UiButton>}
        </div>
        {step === TransferStep.Waiting && me?.id === submittedBy && <UiInlineAlert>{t('transfer.notSelf')}</UiInlineAlert>}
        {step === TransferStep.Done && farm && <UiInlineAlert tone={UiTone.Success}>{t('transfer.result', { farm: farm.id, owner: ownerName(toId), count: following.length })}</UiInlineAlert>}
        {step === TransferStep.Done && farm && formerOwner && <ResourceFormerOwner farm={farm} formerOwner={formerOwner} following={following} />}
      </div>
    </UiSection>
  );
}
