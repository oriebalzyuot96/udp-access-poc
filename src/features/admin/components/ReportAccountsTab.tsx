import { useState } from 'react';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { IconName, UiBadge, UiButton, UiButtonSize, UiButtonVariant, UiInlineAlert, UiPageSkeleton, UiSection, UiTable, UiTone, useToast } from '../../../shared/ui';
import { AidLabel } from '../../layout/components/AidLabel';
import { AidKind } from '../../layout/enums/aid-kind.enum';
import { UDP_APPS_MAPPING } from '../constants/udp-apps-mapping.constants';
import { MatchBasis } from '../enums/match-basis.enum';
import { MatchDecision } from '../enums/match-decision.enum';
import { useLegacyApps } from '../hooks/use-legacy-apps.hook';
import type { LegacyAppsData } from '../interfaces/legacy-apps-data.interface';

type AppRow = LegacyAppsData['apps'][number];
type AccountRow = LegacyAppsData['accounts'][number];
type MatchRow = LegacyAppsData['matches'][number];

const BASIS_LABEL: Record<MatchBasis, TranslationKey> = {
  [MatchBasis.EmiratesId]: 'accounts.basis.eid',
  [MatchBasis.NameAndMobile]: 'accounts.basis.nameMobile',
  [MatchBasis.Name]: 'accounts.basis.name',
};

/**
 * The existing applications whose accounts move to External ID (FRS-UDP-UM UC-14, UM-FR-056, UM-FR-059, AC-UM-29;
 * SRS-SS-IAMAUTH FR-LOC-02, FR-LOC-08; SRS-SS-AUTHZ AS-APP-03): when each application’s old sign-in closes, each account
 * with the platform role its udp_apps value gives and the record it keeps, and the possible duplicates across
 * applications. A verified Emirates ID merges on its own; a weaker match waits for a person to decide.
 */
export function ReportAccountsTab({ canExport }: { canExport: boolean }) {
  const { t, local, formatDate } = useI18n();
  const legacy = useLegacyApps();
  const { sel, dispatch } = useAccessStore();
  const { person: me } = useSession();
  const { notify } = useToast();
  const [decided, setDecided] = useState<Record<string, MatchDecision>>({});
  if (!legacy) return <UiPageSkeleton label={t('loader.page')} />;

  const appName = (value: string): string => { const a = legacy.apps.find((x) => x.udpApps === value); return a ? local(a.name) : value; };
  const roleOf = (value: string): string => { const m = UDP_APPS_MAPPING.find((x) => x.value === value); const r = m ? sel.findRole(m.roleId) : undefined; return r ? local(r.name) : '—'; };
  const decisionOf = (m: MatchRow): MatchDecision => decided[m.id] ?? m.decision;
  const decide = (m: MatchRow, d: MatchDecision): void => {
    if (!me) return;
    setDecided((x) => ({ ...x, [m.id]: d }));
    dispatch({ type: StoreAction.Audit, event: { at: new Date().toISOString(), kind: d === MatchDecision.Merged ? AuditKind.AccountsMerged : AuditKind.AccountsKeptApart, actorId: me.id, subject: `${m.first.username} + ${m.second.username}`, detail: m.basis } });
    notify(t(d === MatchDecision.Merged ? 'accounts.mergedNow' : 'accounts.keptApartNow'), UiTone.Success);
  };

  return (
    <div className="u-stack">
      <UiSection card icon={IconName.Calendar} title={t('accounts.apps.title')} lead={t('accounts.apps.lead')}>
        <AidLabel kind={AidKind.Sample} text={t('accounts.sample')} />
        <UiTable<AppRow>
          caption={t('accounts.apps.title')}
          rows={legacy.apps}
          rowKey={(a) => a.udpApps}
          exportName={canExport ? t('accounts.apps.title') : undefined}
          columns={[
            { id: 'app', header: t('accounts.col.app'), rowHeader: true, primary: true, cell: (a) => local(a.name) },
            { id: 'from', header: t('accounts.col.from'), cell: (a) => formatDate(a.migrationFrom) },
            { id: 'closed', header: t('accounts.col.closed'), cell: (a) => formatDate(a.oldSignInClosed) },
            {
              id: 'state', header: t('accounts.col.state'),
              cell: (a) => a.oldSignInClosed <= sel.today
                ? <UiBadge tone={UiTone.Success}>{t('accounts.state.closed')}</UiBadge>
                : a.migrationFrom <= sel.today ? <UiBadge tone={UiTone.Info}>{t('accounts.state.moving')}</UiBadge> : <UiBadge>{t('accounts.state.planned')}</UiBadge>,
            },
            { id: 'moved', header: t('accounts.col.moved'), cell: (a) => t('accounts.movedOf', { moved: a.moved, total: a.accounts }) },
            { id: 'role', header: t('accounts.col.role'), cell: (a) => roleOf(a.udpApps) },
          ]}
        />
      </UiSection>

      <UiSection card icon={IconName.Users} title={t('accounts.list.title')} lead={t('accounts.list.lead')}>
        <UiTable<AccountRow>
          caption={t('accounts.list.title')}
          rows={legacy.accounts}
          rowKey={(a) => a.username}
          columns={[
            { id: 'user', header: t('accounts.col.username'), rowHeader: true, cell: (a) => <bdi dir="ltr">{a.username}</bdi> },
            { id: 'who', header: t('accounts.col.person'), primary: true, cell: (a) => { const p = sel.findPerson(a.personId); return p ? local(p.name) : a.personId; } },
            { id: 'app', header: t('accounts.col.app'), cell: (a) => appName(a.udpApps) },
            { id: 'cid', header: t('accounts.col.cid'), cell: (a) => <bdi dir="ltr">{a.udpCid}</bdi> },
            { id: 'role', header: t('accounts.col.role'), cell: (a) => roleOf(a.udpApps) },
            { id: 'record', header: t('accounts.col.record'), cell: (a) => (a.linkedRecord ? t('accounts.record.kept', { id: a.linkedRecord }) : t('accounts.record.none')) },
          ]}
        />
        <UiInlineAlert>{t('accounts.record.note')}</UiInlineAlert>
      </UiSection>

      <UiSection card icon={IconName.Link} title={t('accounts.match.title')} lead={t('accounts.match.lead')}>
        <UiTable<MatchRow>
          caption={t('accounts.match.title')}
          rows={legacy.matches}
          rowKey={(m) => m.id}
          columns={[
            { id: 'first', header: t('accounts.col.first'), rowHeader: true, primary: true, cell: (m) => <>{appName(m.first.udpApps)} · <bdi dir="ltr">{m.first.username}</bdi></> },
            { id: 'second', header: t('accounts.col.second'), cell: (m) => <>{appName(m.second.udpApps)} · <bdi dir="ltr">{m.second.username}</bdi></> },
            { id: 'basis', header: t('accounts.col.basis'), cell: (m) => t(BASIS_LABEL[m.basis]) },
            {
              id: 'decision', header: t('accounts.col.decision'),
              cell: (m) => {
                const d = decisionOf(m);
                if (d === MatchDecision.Merged) return <UiBadge tone={UiTone.Success}>{t(m.basis === MatchBasis.EmiratesId && !decided[m.id] ? 'accounts.mergedAuto' : 'accounts.merged')}</UiBadge>;
                if (d === MatchDecision.KeptApart) return <UiBadge>{t('accounts.keptApart')}</UiBadge>;
                return (
                  <span className="u-cluster">
                    <UiBadge tone={UiTone.Warning}>{t('accounts.review')}</UiBadge>
                    <UiButton size={UiButtonSize.Sm} icon={IconName.Link} onClick={() => decide(m, MatchDecision.Merged)}>{t('accounts.merge')}</UiButton>
                    <UiButton size={UiButtonSize.Sm} variant={UiButtonVariant.Secondary} onClick={() => decide(m, MatchDecision.KeptApart)}>{t('accounts.notSame')}</UiButton>
                  </span>
                );
              },
            },
          ]}
        />
      </UiSection>
    </div>
  );
}
