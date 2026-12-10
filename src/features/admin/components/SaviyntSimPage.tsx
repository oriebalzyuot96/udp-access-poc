import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { DOMAIN_LABEL } from '../../../core/authz/constants/labels.constants';
import { AdminRole } from '../../../core/authz/enums/admin-role.enum';
import { AssignmentSource } from '../../../core/data/enums/assignment-source.enum';
import { Domain } from '../../../core/data/enums/domain.enum';
import { RoleStatus } from '../../../core/data/enums/role-status.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { IconName, UiBadge, UiButton, UiDropdown, UiInlineAlert, UiKeyValue, UiSection, UiTable, UiTone } from '../../../shared/ui';
import { Page } from '../../layout/components/Page';
import { AidKind } from '../../layout/enums/aid-kind.enum';
import { PageWidth } from '../../layout/enums/page-width.enum';
import { PERSON_ASSIGNMENT_STATUS } from '../constants/person-assignment-status.constants';
import { SaviyntSimMode } from '../enums/saviynt-sim-mode.enum';
import { personAssignmentStatus } from '../utils/person-assignment-status.util';

/**
 * A stand-in for Saviynt, opened in a new tab by B-01 ("opens Saviynt with UDP preselected"), B-04 and B-05. Staff roles
 * are requested and approved in Saviynt, not in UDP (SRS-SS-AUTHZ 4.3, FRS-UDP-UM V1.0 9.1 and 9.2): the staff member or
 * the manager asks, the domain owner approves after Saviynt’s conflict check, then Saviynt sends the assignment to UDP.
 * Nothing done here changes the POC’s data.
 */
export function SaviyntSimPage() {
  const { t, local, formatDate } = useI18n();
  const [params] = useSearchParams();
  const { person: me } = useSession();
  const { data, sel, roles } = useAccessStore();
  const mode = params.get('mode') === SaviyntSimMode.Person ? SaviyntSimMode.Person : SaviyntSimMode.Request;
  const subject = sel.findPerson(params.get('person') ?? me?.id ?? '') ?? me ?? null;
  const [roleId, setRoleId] = useState(params.get('role') ?? '');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  const requestable = roles.filter((r) => r.status === RoleStatus.Published && r.domain !== Domain.Platform);
  const role = requestable.find((r) => r.id === roleId);
  const owner = role ? data.people.find((p) => p.adminRole === AdminRole.DomainOwner && p.adminDomains?.includes(role.domain)) : undefined;
  // A31: Saviynt holds only what it sent (Saviynt and birthright), never an interim assignment; a role in the query shows that one only.
  const queryRole = params.get('role');
  const held = subject
    ? sel.assignmentsOf(subject.id).filter((a) => (a.source === AssignmentSource.Saviynt || a.source === AssignmentSource.Birthright) && (!queryRole || a.roleId === queryRole))
    : [];

  const submit = (): void => {
    if (!role) return setError(t('saviyntSim.error.role'));
    setError(null);
    setSent(`REQ-${String(Date.now()).slice(-6)}`);
  };

  return (
    <Page aid={AidKind.Simulation} title={t('saviyntSim.title')} lead={t('saviyntSim.lead')} source="SRS-SS-AUTHZ B-01 · B-04 · FRS-UDP-UM V1.0 9.2" width={PageWidth.Narrow}>
      <UiInlineAlert icon={IconName.Info}>{t('saviyntSim.note')}</UiInlineAlert>

      {mode === SaviyntSimMode.Person && subject ? (
        <UiSection card icon={IconName.User} title={t('saviyntSim.person.title', { name: local(subject.name) })} lead={t('saviyntSim.person.lead')}>
          <UiTable
            caption={t('saviyntSim.person.title', { name: local(subject.name) })}
            rows={held}
            rowKey={(a) => a.id}
            columns={[
              { id: 'role', header: t('saviyntSim.col.role'), rowHeader: true, primary: true, cell: (a) => local(sel.findRole(a.roleId)?.name ?? { en: a.roleId, ar: a.roleId }) },
              { id: 'app', header: t('saviyntSim.col.app'), cell: () => 'UDP' },
              { id: 'start', header: t('saviyntSim.col.start'), cell: (a) => formatDate(a.start) },
              { id: 'end', header: t('saviyntSim.col.end'), cell: (a) => (a.end ? formatDate(a.end) : '—') },
              { id: 'status', header: t('person.statusColumn'), cell: (a) => { const st = PERSON_ASSIGNMENT_STATUS[personAssignmentStatus(a, sel.today)]; return <UiBadge tone={st.tone}>{t(st.label)}</UiBadge>; } },
            ]}
          />
          <div className="u-cluster">
            <UiButton icon={IconName.Plus} to={`?mode=${SaviyntSimMode.Request}&app=UDP&person=${encodeURIComponent(subject.id)}`}>{t('saviyntSim.person.request')}</UiButton>
          </div>
        </UiSection>
      ) : sent ? (
        <UiSection card icon={IconName.Check} title={t('saviyntSim.sent.title', { ref: sent })}>
          <UiKeyValue
            items={[
              { id: 'for', label: t('saviyntSim.for'), value: subject ? local(subject.name) : '—' },
              { id: 'role', label: t('saviyntSim.col.role'), value: role ? local(role.name) : '—' },
              { id: 'approver', label: t('saviyntSim.approver'), value: owner ? local(owner.name) : t('saviyntSim.approverDomain', { domain: role ? t(DOMAIN_LABEL[role.domain]) : '' }) },
              { id: 'state', label: t('saviyntSim.state'), value: <UiBadge tone={UiTone.Warning}>{t('saviyntSim.waiting')}</UiBadge> },
            ]}
          />
          <UiInlineAlert>{t('saviyntSim.sent.next')}</UiInlineAlert>
        </UiSection>
      ) : (
        <UiSection card icon={IconName.Key} title={t('saviyntSim.request.title')}>
          <UiKeyValue
            items={[
              { id: 'app', label: t('saviyntSim.col.app'), value: <span><strong>UDP</strong> <UiBadge tone={UiTone.Info}>{t('saviyntSim.preselected')}</UiBadge></span> },
              { id: 'for', label: t('saviyntSim.for'), value: subject ? `${local(subject.name)}${subject.orgUnit ? ` · ${local(subject.orgUnit)}` : ''}` : '—' },
            ]}
          />
          <UiDropdown label={t('saviyntSim.col.role')} value={roleId} onChange={setRoleId} emptyLabel={t('saviyntSim.rolePick')} options={requestable.map((r) => ({ value: r.id, label: local(r.name), hint: t(DOMAIN_LABEL[r.domain]) }))} />
          {role && <UiInlineAlert>{t('saviyntSim.approvalBy', { name: owner ? local(owner.name) : t(DOMAIN_LABEL[role.domain]) })}</UiInlineAlert>}
          {error && <UiInlineAlert tone={UiTone.Danger}>{error}</UiInlineAlert>}
          <div className="u-cluster">
            <UiButton icon={IconName.Send} onClick={submit}>{t('saviyntSim.submit')}</UiButton>
          </div>
        </UiSection>
      )}
    </Page>
  );
}
