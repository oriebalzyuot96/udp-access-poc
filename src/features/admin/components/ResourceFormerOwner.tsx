import { useState } from 'react';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import type { UdpRecord } from '../../../core/data/interfaces/udp-record.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { useSession } from '../../../core/session/providers/SessionProvider';
import type { FormerOwnerRow } from '../interfaces/former-owner-row.interface';
import { IconName, UiBadge, UiButton, UiButtonSize, UiCheckbox, UiInlineAlert, UiSection, UiTable, UiTextarea, UiTone } from '../../../shared/ui';



/**
 * FRS-UDP-UM V1.0 UM-FR-045 and AC-UM-27: after a transfer the previous owner keeps no automatic access. A service domain may
 * allow him to consult history, limited to the records and the period of his ownership, with a justification; each reading
 * is recorded. A record created after the transfer is never readable by him.
 */
export function ResourceFormerOwner({ farm, formerOwner, following }: { farm: UdpRecord; formerOwner: string; following: UdpRecord[] }) {
  const { t, local } = useI18n();
  const { dispatch } = useAccessStore();
  const { person: me } = useSession();
  const [allowed, setAllowed] = useState(false);
  const [why, setWhy] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, boolean>>({});

  const rows: FormerOwnerRow[] = [
    { id: farm.id, label: local(farm.title), ownedThen: true },
    ...following.map((r) => ({ id: r.id, label: local(r.title), ownedThen: true })),
    // A sample record created by the new owner after the transfer.
    { id: `${farm.id}-NEW`, label: t('former.newRecord'), ownedThen: false },
  ];

  const open = (row: FormerOwnerRow): void => {
    if (allowed && !why.trim()) return setError(t('former.whyRequired'));
    setError(null);
    const ok = allowed && row.ownedThen;
    setResults((r) => ({ ...r, [row.id]: ok }));
    if (me) {
      dispatch({
        type: StoreAction.Audit,
        event: { at: new Date().toISOString(), kind: ok ? AuditKind.FormerOwnerHistoryRead : AuditKind.AccessDecisionDenied, actorId: formerOwner, subject: row.id, detail: ok ? `history of ownership period · ${why.trim()}` : allowed ? 'created after the transfer' : 'previous owner, no automatic access' },
      });
    }
  };

  return (
    <UiSection title={t('former.title')} icon={IconName.Clock} lead={t('former.lead')}>
      <UiCheckbox label={t('former.allow')} checked={allowed} onChange={(on) => { setAllowed(on); setResults({}); }} />
      {allowed && <UiTextarea label={t('former.why')} placeholder={t('former.why.placeholder')} value={why} onChange={setWhy} error={error} rows={2} />}
      <UiTable<FormerOwnerRow>
        caption={t('former.title')}
        rows={rows}
        rowKey={(r) => r.id}
        columns={[
          { id: 'record', header: t('former.col.record'), rowHeader: true, primary: true, cell: (r) => `${r.id} · ${r.label}` },
          { id: 'period', header: t('former.col.period'), cell: (r) => t(r.ownedThen ? 'former.during' : 'former.after') },
          { id: 'try', header: t('former.col.try'), cell: (r) => <UiButton size={UiButtonSize.Sm} onClick={() => open(r)}>{t('former.try')}</UiButton> },
          {
            id: 'result', header: t('former.col.result'),
            cell: (r) => (r.id in results ? <UiBadge tone={results[r.id] ? UiTone.Success : UiTone.Danger}>{t(results[r.id] ? 'former.readable' : 'former.refused')}</UiBadge> : '—'),
          },
        ]}
      />
      <UiInlineAlert>{t('former.audit')}</UiInlineAlert>
    </UiSection>
  );
}
