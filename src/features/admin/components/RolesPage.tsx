import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { DOMAIN_LABEL, ROLE_STATUS_LABEL, ROLE_STATUS_TONE, SENSITIVITY_LABEL, SENSITIVITY_TONE } from '../../../core/authz/constants/labels.constants';
import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import { RoleStatus } from '../../../core/data/enums/role-status.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import { useApprovalActions } from '../../../core/data/hooks/use-approval-actions.hook';
import type { Role } from '../../../core/data/interfaces/role.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { DataTable } from '../../layout/components/DataTable';
import { Page } from '../../layout/components/Page';
import {
  IconName,
  UiBadge,
  UiButton,
  UiButtonSize,
  UiButtonVariant,
  UiConfirmDialog,
  UiConfirmTone,
  UiDropdown,
  UiTone,
  useToast,
} from '../../../shared/ui';
import { ROLE_TEMPLATES } from '../constants/role-templates.constants';
import { useRoleAccess } from '../hooks/use-role-access.hook';
import { RolesAppMapping } from './RolesAppMapping';
import { analyzeRole } from '../utils/role-analysis.util';
import { roleHolders } from '../utils/role-holders.util';
import { RoleMoveHolders } from './RoleMoveHolders';

/** Wireframe B-12: the roles of a domain and their state. Domain admins see and change only their own domain. */
export function RolesPage() {
  const { t, local } = useI18n();
  const navigate = useNavigate();
  const { roles, approvals, data, sel } = useAccessStore();
  const access = useRoleAccess();
  const actions = useApprovalActions();
  const { notify } = useToast();
  const [retiring, setRetiring] = useState<Role | null>(null);
  const [moving, setMoving] = useState<Role | null>(null);

  const rows = roles.filter((r) => access.inScope(r.domain));
  const holdersOf = (r: Role) => roleHolders(r, data, sel.today);
  const openVersion = (r: Role): Role | undefined => roles.find((x) => x.baseId === r.id);
  const retirementPending = (r: Role): boolean =>
    approvals.some((a) => a.kind === ApprovalKind.RoleChange && a.subjectId === r.id && a.status === ApprovalStatus.Waiting && a.snapshot?.retire);

  const holdersText = (r: Role): string => {
    const h = holdersOf(r);
    if (r.population === UserPopulation.Customer) {
      const parts = [h.byType ? t('roles.holders.byType') : '', h.delegated ? t('roles.holders.delegated', { count: h.delegated }) : ''].filter(Boolean);
      return parts.length ? parts.join(t('common.listSeparator')) : t('roles.holders.none');
    }
    return h.staff ? t('roles.holders.staff', { count: h.staff }) : t('roles.holders.none');
  };

  const startVersion = (r: Role): void => {
    const existing = openVersion(r);
    const id = existing?.id ?? actions.newRoleVersion(r.id);
    if (!id) return;
    if (!existing) notify(t('roles.versionStarted', { name: local(r.name), version: r.version + 1 }), UiTone.Info);
    navigate(routeTo(RoutePath.Role, { id }));
  };

  const confirmRetire = (): void => {
    if (!retiring) return;
    const sent = actions.retireRole(retiring, holdersOf(retiring).total);
    if (sent) notify(t('roles.retireSent', { name: local(retiring.name) }), UiTone.Success);
    setRetiring(null);
  };

  return (
    <Page
      title={t('roles.title')}
      lead={t('roles.lead2')}
      source="Wireframe B-12"
      actions={
        access.canCreate ? (
          <div className="u-cluster">
            <UiDropdown
              label={t('roles.fromTemplate')}
              showLabel={false}
              emptyLabel={t('roles.fromTemplate')}
              value=""
              options={ROLE_TEMPLATES.map((tpl) => ({ value: tpl.id, label: t(tpl.label) }))}
              onChange={(v) => v && navigate(`${RoutePath.RoleNew}?template=${v}`)}
            />
            <UiButton to={RoutePath.RoleNew} icon={IconName.Plus}>{t('roles.fromScratch')}</UiButton>
          </div>
        ) : undefined
      }
    >
      <DataTable<Role>
        caption={t('roles.title')}
        rows={rows}
        rowKey={(r) => r.id}
        exportName="roles"
        columns={[
          { id: 'name', header: t('roles.name'), rowHeader: true, cell: (r) => <Link to={routeTo(RoutePath.Role, { id: r.id })}>{local(r.name)}</Link> },
          { id: 'domain', header: t('roles.domain'), cell: (r) => t(DOMAIN_LABEL[r.domain]) },
          { id: 'population', header: t('roles.population'), cell: (r) => t(r.population === UserPopulation.Staff ? 'population.staff' : 'population.customer') },
          { id: 'version', header: t('roles.version'), cell: (r) => <span dir="ltr">v{r.version}</span>, sortValue: (r) => r.version },
          {
            id: 'status',
            primary: true,
            header: t('roles.status'),
            cell: (r) => (
              <>
                <UiBadge tone={ROLE_STATUS_TONE[r.status]}>{t(ROLE_STATUS_LABEL[r.status])}</UiBadge>
                {retirementPending(r) && <> <UiBadge tone={UiTone.Warning}>{t('roles.retirePending')}</UiBadge></>}
              </>
            ),
          },
          {
            id: 'risk',
            header: t('roles.risk'),
            cell: (r) => {
              const risk = analyzeRole(r, data).risk;
              return <UiBadge tone={SENSITIVITY_TONE[risk]}>{t(SENSITIVITY_LABEL[risk])}</UiBadge>;
            },
            sortValue: (r) => ['low', 'medium', 'high'].indexOf(analyzeRole(r, data).risk),
          },
          { id: 'holders', header: t('roles.holders'), cell: holdersText, sortValue: (r) => holdersOf(r).total },
          { id: 'owner', header: t('roles.owner'), cell: (r) => { const p = sel.findPerson(r.owner); return p ? local(p.name) : '—'; } },
          {
            id: 'actions',
            header: t('roles.actions'),
            unsortable: true,
            cell: (r) => {
              const canVersion = r.status === RoleStatus.Published && access.canEdit(r);
              const canRetire = r.status === RoleStatus.Published && access.canRetire(r) && holdersOf(r).total === 0 && !retirementPending(r) && !openVersion(r);
              const canMove = r.status === RoleStatus.Published && access.canRetire(r) && holdersOf(r).staff > 0;
              if (!canVersion && !canRetire && !canMove) return null;
              return (
                <div className="u-cluster">
                  {canVersion && (
                    <UiButton size={UiButtonSize.Sm} variant={UiButtonVariant.Secondary} icon={IconName.Layers} onClick={() => startVersion(r)}>
                      {openVersion(r) ? t('roles.openVersion', { version: r.version + 1 }) : t('roles.newVersion')}
                    </UiButton>
                  )}
                  {canMove && (
                    <UiButton size={UiButtonSize.Sm} variant={UiButtonVariant.Ghost} icon={IconName.Users} onClick={() => setMoving(r)}>
                      {t('moveHolders.button')}
                    </UiButton>
                  )}
                  {canRetire && (
                    <UiButton size={UiButtonSize.Sm} variant={UiButtonVariant.Ghost} icon={IconName.XCircle} onClick={() => setRetiring(r)}>
                      {t('roles.retire')}
                    </UiButton>
                  )}
                </div>
              );
            },
          },
        ]}
      />

      <UiConfirmDialog
        open={retiring !== null}
        title={t('roles.retire.title')}
        message={t('roles.retire.text')}
        confirmLabel={t('roles.retire')}
        cancelLabel={t('common.cancel')}
        confirmIcon={IconName.XCircle}
        tone={UiConfirmTone.Warning}
        onConfirm={confirmRetire}
        onCancel={() => setRetiring(null)}
      >
        {retiring && <strong>{local(retiring.name)}</strong>}
      </UiConfirmDialog>
      <RoleMoveHolders role={moving} onClose={() => setMoving(null)} />
      <RolesAppMapping />
    </Page>
  );
}
