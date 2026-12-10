import { useState } from 'react';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { IconName, UiBadge, UiButton, UiButtonSize, UiButtonVariant, UiInlineAlert, UiSection, UiTable, UiTag, UiTone, useToast } from '../../../shared/ui';
import { AidLabel } from '../../layout/components/AidLabel';
import { Page } from '../../layout/components/Page';
import { AidKind } from '../../layout/enums/aid-kind.enum';
import { PARTNER_REGISTRATIONS, SUPPLIER_ENGINEERS } from '../constants/external-accounts.constants';

type PartnerRow = (typeof PARTNER_REGISTRATIONS)[number];
type EngineerRow = (typeof SUPPLIER_ENGINEERS)[number];

/**
 * FRS UC-04 / IAM UT-09: a foreign trade partner registers a local account, ADAFSA approves it, and the partner then signs
 * in with e-mail and MFA to the services open to them. FRS UC-08: a supplier engineer gets access only on approved evidence
 * and a named sponsor; it ends on the assignment end date, and the sponsor extends it through Saviynt (FR-CON-02).
 */
export function ExternalAccountsPage() {
  const { t, local, formatDate } = useI18n();
  const { sel, dispatch } = useAccessStore();
  const { person: me } = useSession();
  const { can } = usePermission();
  const { notify } = useToast();
  const mayDecide = can(PageKey.AdminExternal, ActionType.Approve);
  const [decided, setDecided] = useState<Record<string, 'approved' | 'rejected'>>({});

  const audit = (kind: AuditKind, subject: string, detail: string): void => {
    if (me) dispatch({ type: StoreAction.Audit, event: { at: new Date().toISOString(), kind, actorId: me.id, subject, detail } });
  };
  const decide = (r: PartnerRow, d: 'approved' | 'rejected'): void => {
    setDecided((x) => ({ ...x, [r.id]: d }));
    audit(AuditKind.PartnerRegistrationDecided, r.id, d);
    notify(t(d === 'approved' ? 'external.partner.approvedNow' : 'external.partner.rejectedNow', { company: r.company }), UiTone.Success);
  };
  const person = (id: string): string => { const p = sel.findPerson(id); return p ? local(p.name) : id; };

  return (
    <Page title={t('external.title')} lead={t('external.lead')} source="FRS UC-04 · UC-08 · IAM UT-09">
      <AidLabel kind={AidKind.Sample} text={t('external.sample')} />

      <UiSection card icon={IconName.Building} title={t('external.partner.title')} lead={t('external.partner.lead')}>
        <UiInlineAlert>{t('external.partner.exception')}</UiInlineAlert>
        <UiTable<PartnerRow>
          caption={t('external.partner.title')}
          rows={PARTNER_REGISTRATIONS}
          rowKey={(r) => r.id}
          columns={[
            { id: 'company', header: t('external.col.company'), rowHeader: true, primary: true, cell: (r) => <>{r.company} <UiTag>{r.id}</UiTag></> },
            { id: 'email', header: t('external.col.email'), cell: (r) => <bdi dir="ltr">{r.email}</bdi> },
            { id: 'evidence', header: t('external.col.evidence'), cell: (r) => r.evidence },
            { id: 'submitted', header: t('external.col.submitted'), cell: (r) => formatDate(r.submitted) },
            {
              id: 'decision', header: t('external.col.decision'),
              cell: (r) => decided[r.id] === 'approved' ? <UiBadge tone={UiTone.Success}>{t('external.partner.approved')}</UiBadge>
                : decided[r.id] === 'rejected' ? <UiBadge>{t('external.partner.rejected')}</UiBadge>
                : mayDecide ? (
                  <span className="u-cluster">
                    <UiButton size={UiButtonSize.Sm} icon={IconName.Check} onClick={() => decide(r, 'approved')}>{t('external.approve')}</UiButton>
                    <UiButton size={UiButtonSize.Sm} variant={UiButtonVariant.Secondary} onClick={() => decide(r, 'rejected')}>{t('external.reject')}</UiButton>
                  </span>
                ) : <UiBadge tone={UiTone.Warning}>{t('external.partner.waiting')}</UiBadge>,
            },
          ]}
        />
        <p>{t('external.partner.after')}</p>
      </UiSection>

      <UiSection card icon={IconName.Key} title={t('external.supplier.title')} lead={t('external.supplier.lead')}>
        <UiTable<EngineerRow>
          caption={t('external.supplier.title')}
          rows={SUPPLIER_ENGINEERS}
          rowKey={(e) => e.id}
          columns={[
            { id: 'name', header: t('external.col.engineer'), rowHeader: true, primary: true, cell: (e) => <>{e.name} <UiTag>{e.id}</UiTag></> },
            { id: 'supplier', header: t('external.col.supplier'), cell: (e) => e.supplier },
            { id: 'sponsor', header: t('external.col.sponsor'), cell: (e) => person(e.sponsorId) },
            { id: 'assignment', header: t('external.col.assignment'), cell: (e) => <>{e.assignment} · {e.evidence}</> },
            { id: 'end', header: t('external.col.end'), cell: (e) => formatDate(e.end) },
            {
              id: 'state', header: t('external.col.state'),
              cell: (e) => e.end < sel.today
                ? <UiBadge>{t('external.supplier.ended')}</UiBadge>
                : <UiBadge tone={UiTone.Success}>{t('external.supplier.active')}</UiBadge>,
            },
          ]}
        />
        <UiInlineAlert>{t('external.supplier.missingEvent')}</UiInlineAlert>
      </UiSection>
    </Page>
  );
}
