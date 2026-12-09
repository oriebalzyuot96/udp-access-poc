import { useState } from 'react';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { AuditMode } from '../../../core/data/enums/audit-mode.enum';
import { DelegationStatus } from '../../../core/data/enums/delegation-status.enum';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import { Assurance } from '../../../core/data/enums/assurance.enum';
import { licenceValid } from '../../../core/data/utils/licence-label.util';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { IconName, UiBadge, UiButton, UiButtonSize, UiButtonVariant, UiDropdown, UiEmptyState, UiInlineAlert, UiSection, UiTable, UiTone, useToast } from '../../../shared/ui';
import { Page } from '../../layout/components/Page';
import { REPRESENTATIVE_DAYS, REPRESENTATIVE_ROLE_LABEL, REPRESENTATIVE_SERVICES } from '../constants/representative-options.constants';
import { RepresentativeRole } from '../enums/representative-role.enum';
import type { RepresentativeGrant } from '../interfaces/representative-grant.interface';

const DAY_MS = 86_400_000;
/** The platform role of the owner’s signatory capacity. */
const SIGNATORY_ROLE = 'r-est-signatory';

/**
 * FR-EST-04: the owner (signatory) or an establishment administrator grants Agent and Administrator roles to other
 * verified persons, limits each to one service and an end date, and revokes them. Only for the establishment the person
 * acts for now; the representatives that come from the Delegation service are listed read-only.
 */
export function RepresentativesPage() {
  const { t, local, formatDate } = useI18n();
  const { person, actingFor } = useSession();
  const { data, sel, dispatch } = useAccessStore();
  const { notify } = useToast();
  const [grants, setGrants] = useState<RepresentativeGrant[]>([]);
  const [who, setWho] = useState('');
  const [role, setRole] = useState<string>(RepresentativeRole.Agent);
  const [service, setService] = useState('lic.submit-permit');
  const [days, setDays] = useState('30');
  const [error, setError] = useState<string | null>(null);

  const est = actingFor ? sel.findEstablishment(actingFor) : undefined;
  const mine = person && actingFor ? sel.activeDelegation(person.id, actingFor) : undefined;
  const licenceOk = est ? licenceValid(est, sel.today) : false;
  const mayGrant = licenceOk && (mine?.roleId === SIGNATORY_ROLE || grants.some((g) => g.personId === person?.id && g.role === RepresentativeRole.Administrator));
  const title = t('reps.title');

  if (!person || !est || !mine) {
    return (
      <Page title={title} lead={t('reps.lead')} source="SRS-SS-IAMAUTH FR-EST-04 · AC-10">
        <UiEmptyState icon={IconName.Building} text={t('reps.chooseFirst')} action={<UiButton to={RoutePath.ChooseEstablishment} icon={IconName.Building}>{t('reps.choose')}</UiButton>} />
      </Page>
    );
  }

  const fromService = data.delegations.filter((d) => d.establishmentId === est.id && d.status === DelegationStatus.Active);
  // Only verified persons (UAE PASS SOP2 or higher) may be given a role, never oneself.
  const candidates = data.people.filter((p) => p.population === UserPopulation.Customer && p.id !== person.id && (p.assurance === Assurance.Sop2 || p.assurance === Assurance.Sop3));
  const name = (id: string): string => { const p = sel.findPerson(id); return p ? local(p.name) : id; };
  const serviceLabel = (value: string): string => t(REPRESENTATIVE_SERVICES.find((s) => s.value === value)?.label ?? 'reps.service.all');
  const audit = (detail: string, subject: string): void =>
    dispatch({ type: StoreAction.Audit, event: { at: new Date().toISOString(), kind: AuditKind.RepresentativeChanged, actorId: person.id, subject, detail, mode: AuditMode.ActingFor, actedFor: est.id, roleUsed: mine.roleId } });

  const grant = (): void => {
    if (!who) return setError(t('reps.error.who'));
    const until = new Date(Date.parse(sel.today) + Number(days) * DAY_MS).toISOString().slice(0, 10);
    const next: RepresentativeGrant = { id: `RG-${grants.length + 1}`, personId: who, role: role as RepresentativeRole, service: role === RepresentativeRole.Agent ? service : '', until };
    setGrants((g) => [...g, next]);
    audit(`grant ${next.role} ${next.service || 'all'} until ${until}`, who);
    notify(t('reps.granted', { name: name(who), until: formatDate(until) }), UiTone.Success);
    setWho('');
    setError(null);
  };
  const revoke = (g: RepresentativeGrant): void => {
    setGrants((all) => all.filter((x) => x.id !== g.id));
    audit(`revoke ${g.role}`, g.personId);
    notify(t('reps.revoked', { name: name(g.personId) }), UiTone.Info);
  };

  return (
    <Page title={title} lead={t('reps.lead')} source="SRS-SS-IAMAUTH FR-EST-04 · AC-10">
      <UiInlineAlert icon={IconName.Building}>{t('reps.for', { establishment: local(est.name) })}</UiInlineAlert>

      {mayGrant ? (
        <UiSection title={t('reps.grantTitle')} icon={IconName.UserPlus} lead={t('reps.grantLead')} card>
          <div className="u-cluster">
            <UiDropdown label={t('reps.field.who')} value={who} emptyLabel={t('reps.field.whoEmpty')} onChange={setWho} options={candidates.map((p) => ({ value: p.id, label: local(p.name) }))} />
            <UiDropdown label={t('reps.field.role')} value={role} onChange={setRole} options={Object.values(RepresentativeRole).map((r) => ({ value: r, label: t(REPRESENTATIVE_ROLE_LABEL[r]) }))} />
            {role === RepresentativeRole.Agent && (
              <UiDropdown label={t('reps.field.service')} value={service} onChange={setService} options={REPRESENTATIVE_SERVICES.map((s) => ({ value: s.value, label: t(s.label) }))} />
            )}
            <UiDropdown label={t('reps.field.days')} value={days} onChange={setDays} options={REPRESENTATIVE_DAYS.map((d) => ({ value: String(d), label: t('reps.days', { count: d }) }))} />
          </div>
          {error && <UiInlineAlert tone={UiTone.Danger} live>{error}</UiInlineAlert>}
          <div className="u-cluster">
            <UiButton icon={IconName.UserPlus} onClick={grant}>{t('reps.grant')}</UiButton>
          </div>
        </UiSection>
      ) : (
        <UiInlineAlert icon={IconName.Lock}>{t(licenceOk ? 'reps.notOwner' : 'msg.customer.licence')}</UiInlineAlert>
      )}

      <UiSection title={t('reps.granted.title')} icon={IconName.Users}>
        {grants.length === 0 ? (
          <UiEmptyState icon={IconName.Users} text={t('reps.none')} />
        ) : (
          <UiTable<RepresentativeGrant>
            caption={t('reps.granted.title')}
            rows={grants}
            rowKey={(g) => g.id}
            columns={[
              { id: 'who', header: t('reps.field.who'), rowHeader: true, primary: true, cell: (g) => name(g.personId) },
              { id: 'role', header: t('reps.field.role'), cell: (g) => <UiBadge tone={UiTone.Info}>{t(REPRESENTATIVE_ROLE_LABEL[g.role])}</UiBadge> },
              { id: 'service', header: t('reps.field.service'), cell: (g) => serviceLabel(g.service) },
              { id: 'until', header: t('reps.col.until'), cell: (g) => formatDate(g.until) },
              { id: 'action', header: t('reps.col.action'), cell: (g) => mayGrant ? <UiButton size={UiButtonSize.Sm} variant={UiButtonVariant.Secondary} icon={IconName.XCircle} onClick={() => revoke(g)}>{t('reps.revoke')}</UiButton> : '—' },
            ]}
          />
        )}
      </UiSection>

      <UiSection title={t('reps.fromService.title')} icon={IconName.Link} lead={t('reps.fromService.lead')}>
        <UiTable
          caption={t('reps.fromService.title')}
          rows={fromService}
          rowKey={(d) => d.id}
          columns={[
            { id: 'who', header: t('reps.field.who'), rowHeader: true, primary: true, cell: (d) => name(d.personId) },
            { id: 'capacity', header: t('reps.col.capacity'), cell: (d) => local(d.capacity) },
            { id: 'until', header: t('reps.col.until'), cell: (d) => formatDate(d.validUntil) },
            { id: 'case', header: t('reps.col.case'), cell: (d) => d.caseRef ?? '—' },
          ]}
        />
      </UiSection>
    </Page>
  );
}
