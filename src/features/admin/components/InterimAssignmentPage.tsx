import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { DOMAIN_LABEL, REGION_LABEL, SENSITIVITY_LABEL, SENSITIVITY_TONE } from '../../../core/authz/constants/labels.constants';
import { AdminRole } from '../../../core/authz/enums/admin-role.enum';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { Region } from '../../../core/data/enums/region.enum';
import { RoleStatus } from '../../../core/data/enums/role-status.enum';
import { ScopeKind } from '../../../core/data/enums/scope-kind.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import type { Person } from '../../../core/data/interfaces/person.interface';
import { useApprovalActions } from '../../../core/data/hooks/use-approval-actions.hook';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { useSession } from '../../../core/session/providers/SessionProvider';
import {
  IconName,
  UiBadge,
  UiButton,
  UiButtonVariant,
  UiCheckbox,
  UiDatePicker,
  UiDropdown,
  UiEmptyState,
  UiInlineAlert,
  UiKeyValue,
  UiPageSkeleton,
  UiRadioGroup,
  UiRowList,
  UiSection,
  UiTextarea,
  UiTone,
  useToast,
  type UiDatePickerLabels,
} from '../../../shared/ui';
import { Page, PageSplit } from '../../layout/components/Page';
import { PageWidth } from '../../layout/enums/page-width.enum';
import { InterimCheckId } from '../enums/interim-check-id.enum';
import { SaviyntDomainMode } from '../enums/saviynt-domain-mode.enum';
import { useSaviynt } from '../hooks/use-saviynt.hook';
import type { InterimCheck } from '../interfaces/interim-check.interface';
import type { SaviyntDomain } from '../interfaces/saviynt-domain.interface';
import { interimRisk } from '../utils/interim-risk.util';
import { interimApprovalInput } from '../utils/interim-approval-input.util';

/**
 * Wireframe B-06 (AS-ASG-04): a domain admin proposes a role for a person, in their own domain, while interim mode is on.
 * End date required and no later than the planned Saviynt date; a second admin of the same domain approves.
 * The page refuses when the domain is not in interim mode, or has reached its cut-over (AS-ASG-05, AS-ASG-09, AC-UM-16).
 */
export function InterimAssignmentPage() {
  const { t, local } = useI18n();
  const { id } = useParams();
  const { sel } = useAccessStore();
  const { domains } = useAdminScope();
  const saviynt = useSaviynt();
  const person = sel.findPerson(id);
  const title = t('interim.title');

  if (!person || person.population !== UserPopulation.Staff) {
    return <Page title={t('common.notFound')}><UiEmptyState icon={IconName.Alert} text={t('common.notFound.text')} /></Page>;
  }
  if (!saviynt) return <Page title={title} source="Wireframe B-06"><UiPageSkeleton label={t('loader.page')} /></Page>;

  // The admin's own domains that are in interim mode and not yet at cut-over; the person's home domain first.
  const open = saviynt.domains.filter((d) => d.mode === SaviyntDomainMode.Interim && d.date > sel.today && domains !== null && domains.includes(d.domain));
  const domain = open.find((d) => d.domain === person.homeDomain) ?? open[0];
  if (!domain) {
    const own = saviynt.domains.find((d) => domains?.includes(d.domain));
    const reason = !own ? 'interim.refused.noDomain' : own.mode === SaviyntDomainMode.Saviynt ? 'interim.refused.saviynt' : 'interim.refused.cutover';
    return (
      <Page title={title} lead={local(person.name)} source="Wireframe B-06 · AS-ASG-05, AS-ASG-09" width={PageWidth.Narrow}>
        <UiEmptyState
          icon={IconName.Lock}
          title={t('interim.refusedTitle')}
          text={t(reason, { domain: own ? t(DOMAIN_LABEL[own.domain]) : '' })}
          action={<UiButton to={routeTo(RoutePath.Person, { id: person.id })} variant={UiButtonVariant.Secondary}>{t('interim.backToPerson')}</UiButton>}
        />
      </Page>
    );
  }
  return <InterimForm person={person} domain={domain} />;
}

function InterimForm({ person, domain }: { person: Person; domain: SaviyntDomain }) {
  const { t, local, lang, formatDate } = useI18n();
  const { sel, data, roles } = useAccessStore();
  const { person: me } = useSession();
  const { notify } = useToast();
  const { submitApproval } = useApprovalActions();
  const navigate = useNavigate();

  const offered = roles.filter((r) => r.domain === domain.domain && r.population === UserPopulation.Staff && r.status === RoleStatus.Published);
  const [roleId, setRoleId] = useState('');
  const [scopeKind, setScopeKind] = useState<ScopeKind>(ScopeKind.OrgUnit);
  const [regions, setRegions] = useState<Region[]>(person.region ? [person.region] : []);
  const [start, setStart] = useState(sel.today);
  const [end, setEnd] = useState('');
  const [justification, setJustification] = useState('');
  const [tried, setTried] = useState(false);

  const role = sel.findRole(roleId);
  const rolePerms = role ? sel.rolePermissions(role) : [];
  const held = sel.heldPermissions(person.id);
  const conflicts = data.conflicts.filter(
    (c) => (rolePerms.includes(c.first) && (held.has(c.second) || rolePerms.includes(c.second))) || (rolePerms.includes(c.second) && held.has(c.first)),
  );
  const alreadyHeld = !!role && sel.assignmentsOf(person.id).some((a) => a.roleId === role.id && sel.inEffect(a));
  const endOk = !!end && end <= domain.date && end >= start;

  const checks: InterimCheck[] = role
    ? [
        {
          id: InterimCheckId.Population,
          ok: role.population === UserPopulation.Staff && person.population === UserPopulation.Staff,
          text: t('interim.check.population'),
        },
        {
          id: InterimCheckId.ScopeType,
          ok: scopeKind !== ScopeKind.Region || regions.length > 0,
          text: t(scopeKind === ScopeKind.Everywhere ? 'interim.check.scopeEverywhere' : scopeKind === ScopeKind.OrgUnit ? 'interim.check.scopeOrgUnit' : scopeKind === ScopeKind.Sector ? 'interim.check.scopeSector' : regions.length ? 'interim.check.scopeRegion' : 'interim.check.scopeMissing'),
        },
        {
          id: InterimCheckId.Conflicts,
          ok: conflicts.length === 0 && !alreadyHeld,
          text: alreadyHeld
            ? t('interim.check.alreadyHeld')
            : conflicts.length
              ? t('interim.check.conflict', { rules: conflicts.map((c) => local(c.name)).join(t('common.listSeparator')) })
              : t('interim.check.noConflict'),
        },
        {
          id: InterimCheckId.EndDate,
          ok: endOk,
          text: !end ? t('interim.check.endMissing') : end < start ? t('interim.check.endBeforeStart') : end > domain.date ? t('interim.check.endAfterCutover', { date: formatDate(domain.date) }) : t('interim.check.endOk', { date: formatDate(end) }),
        },
      ]
    : [];
  const risk = interimRisk(rolePerms.map((k) => sel.findPermission(k)), scopeKind);
  const approvers = data.people.filter((p) => p.id !== me?.id && (p.adminRole === AdminRole.DomainAdmin || p.adminRole === AdminRole.DomainOwner) && p.adminDomains?.includes(domain.domain));
  const ready = !!role && checks.every((c) => c.ok) && justification.trim().length > 0;

  const dateLabels: UiDatePickerLabels = {
    placeholder: t('date.placeholder'), calendar: t('date.calendar'), previous: t('date.previous'), next: t('date.next'),
    chooseMonth: t('date.chooseMonth'), chooseYear: t('date.chooseYear'), today: t('date.today'), clear: t('date.clear'),
  };
  const backTo = routeTo(RoutePath.Person, { id: person.id });

  const submit = (): void => {
    setTried(true);
    if (!role || !me || !ready) {
      notify(t('interim.fix'), UiTone.Warning);
      return;
    }
    submitApproval(
      interimApprovalInput({
        person,
        role,
        domain,
        scope: { kind: scopeKind, regions: scopeKind === ScopeKind.Region ? regions : [] },
        start,
        end,
        justification: justification.trim(),
        risk,
      }),
    );
    notify(t('interim.submitted', { domain: t(DOMAIN_LABEL[domain.domain]) }), UiTone.Success);
    navigate(backTo);
  };

  return (
    <Page
      title={t('interim.title')}
      lead={t('interim.lead', { name: local(person.name), domain: t(DOMAIN_LABEL[domain.domain]) })}
      source="Wireframe B-06 · AS-ASG-04"
    >
      <UiInlineAlert tone={UiTone.Warning}>{t('interim.modeNote', { domain: t(DOMAIN_LABEL[domain.domain]), date: formatDate(domain.date) })}</UiInlineAlert>
      <PageSplit>
        <UiSection title={t('interim.form')} icon={IconName.Edit} card>
          <div className="u-stack">
            <UiDropdown
              label={t('interim.role')}
              options={offered.map((r) => ({ value: r.id, label: `${local(r.name)} · ${t('person.version', { version: r.version })}` }))}
              value={roleId}
              onChange={setRoleId}
              emptyLabel={t('interim.chooseRole')}
            />
            {offered.length === 0 && <p className="u-muted">{t('interim.noRoles')}</p>}
            {tried && !role && <UiInlineAlert tone={UiTone.Danger}>{t('interim.roleRequired')}</UiInlineAlert>}
            <UiRadioGroup<ScopeKind>
              label={t('interim.scopeType')}
              showLabel
              value={scopeKind}
              onChange={setScopeKind}
              options={[
                { value: ScopeKind.OrgUnit, label: t('scope.orgUnit'), hint: t('interim.scope.orgUnitHint') },
                { value: ScopeKind.Region, label: t('interim.scope.region'), hint: t('interim.scope.regionHint') },
                { value: ScopeKind.Sector, label: t('scope.sector'), hint: t('interim.scope.sectorHint') },
                { value: ScopeKind.Everywhere, label: t('scope.everywhere'), hint: t('interim.scope.everywhereHint') },
              ]}
            />
            {scopeKind === ScopeKind.Region && (
              <fieldset className="u-stack">
                <legend>{t('interim.scopeValue')}</legend>
                {Object.values(Region).map((r) => (
                  <UiCheckbox
                    key={r}
                    label={t(REGION_LABEL[r])}
                    checked={regions.includes(r)}
                    onChange={(on) => setRegions((list) => (on ? [...list, r] : list.filter((x) => x !== r)))}
                  />
                ))}
              </fieldset>
            )}
            <UiDatePicker label={t('interim.start')} value={start} onChange={setStart} labels={dateLabels} locale={lang} min={sel.today} max={domain.date} />
            <UiDatePicker label={t('interim.end')} value={end} onChange={setEnd} labels={dateLabels} locale={lang} min={start || sel.today} max={domain.date} />
            <p className="u-muted">{t('interim.endHint', { date: formatDate(domain.date) })}</p>
            <UiTextarea
              label={t('interim.justification')} placeholder={t('ph.interimJustification')}
              hint={t('interim.justificationHint')}
              value={justification}
              onChange={setJustification}
              rows={4}
              error={tried && !justification.trim() ? t('interim.justificationRequired') : undefined}
            />
          </div>
        </UiSection>

        <div className="u-stack">
          <UiSection title={t('interim.checks')} icon={IconName.CheckCircle} card live>
            {checks.length === 0 ? (
              <p className="u-muted">{t('interim.checksWaiting')}</p>
            ) : (
              <UiRowList
                rows={checks.map((c) => ({
                  id: c.id,
                  title: c.text,
                  start: <UiBadge tone={c.ok ? UiTone.Success : UiTone.Danger}>{t(c.ok ? 'interim.pass' : 'interim.fail')}</UiBadge>,
                }))}
              />
            )}
          </UiSection>

          <UiSection title={t('interim.review')} icon={IconName.Users} card>
            <UiKeyValue
              items={[
                { id: 'risk', label: t('interim.risk'), value: role ? <UiBadge tone={SENSITIVITY_TONE[risk]}>{t(SENSITIVITY_LABEL[risk])}</UiBadge> : '—' },
                {
                  id: 'approver',
                  label: t('interim.approver'),
                  value: approvers.length ? approvers.map((p) => local(p.name)).join(t('common.listSeparator')) : t('interim.approverAny', { domain: t(DOMAIN_LABEL[domain.domain]) }),
                },
                { id: 'maker', label: t('interim.maker'), value: me ? local(me.name) : '—' },
              ]}
            />
            <p className="u-muted">{t('interim.makerChecker')}</p>
          </UiSection>

          <div className="u-cluster">
            <UiButton icon={IconName.Send} onClick={submit}>{t('interim.submit')}</UiButton>
            <UiButton variant={UiButtonVariant.Secondary} to={backTo}>{t('common.cancel')}</UiButton>
          </div>
        </div>
      </PageSplit>
    </Page>
  );
}
