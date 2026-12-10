import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { ServicesTab } from '../enums/services-tab.enum';
import { DOMAIN_LABEL } from '../../../core/authz/constants/labels.constants';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import type { Domain } from '../../../core/data/enums/domain.enum';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { IconName, UiBadge, UiButton, UiButtonSize, UiButtonVariant, UiEmptyState, UiInlineAlert, UiKeyValue, UiRowList, UiSection, UiStatGrid, UiTag, UiTone, useToast, type UiRow } from '../../../shared/ui';
import { DataTable } from '../../layout/components/DataTable';
import { Page } from '../../layout/components/Page';
import { TASK_SHARE_STATUS } from '../constants/task-share-status.constants';
import { TASK_STATUS } from '../constants/task-status.constants';
import { TaskShareStatus } from '../enums/task-share-status.enum';
import { TaskSourceKind } from '../enums/task-source-kind.enum';
import { TaskStatus } from '../enums/task-status.enum';
import { useServiceCatalogue } from '../hooks/use-service-catalogue.hook';
import { useTaskShares } from '../hooks/use-task-shares.hook';
import type { TaskDetail } from '../interfaces/task-detail.interface';
import type { TaskRequirement } from '../interfaces/task-requirement.interface';
import { buildTaskManifest } from '../utils/task-manifest.util';
import { RegistrationManifestDialog } from './RegistrationManifestDialog';
import '../styles/service-registry.scss';
import { TaskCompositeDeclaration } from './TaskCompositeDeclaration';

const domainOf = (permission: string): Domain => permission.split(':')[0] as Domain;

/** The old tasks address opens the tasks tab of the services page (Figure 9: eleven pages). */
export function TasksPage() {
  return <Navigate to={`${RoutePath.Services}?tab=${ServicesTab.Tasks}`} replace />;
}

/**
 * Wireframe B-11, shown as a tab of the services page: every business task, the permissions it needs across domains and its status (SRS-SS-AUTHZ 5.12).
 * Read by all admins; tasks come only from registration (B.3). Data owners answer share requests here.
 */
export function TasksPanel() {
  const { t, local, formatDateTime } = useI18n();
  const { tasks, findPermission } = useServiceCatalogue();
  const { shareOf, statusOf, mayAnswer } = useTaskShares();
  const { can } = usePermission();
  const { inScope } = useAdminScope();
  const isDataOwner = can(PageKey.AdminTasks, ActionType.ApproveShare);
  const count = (status: TaskStatus): number => tasks.filter((task) => statusOf(task) === status).length;

  // Share requests waiting for this data owner: another domain's task needs a read of the owner's domain.
  const requests = isDataOwner
    ? tasks.flatMap((task) =>
        [...task.requires, ...task.optional]
          .filter((p) => inScope(domainOf(p)) && shareOf(task, p) === TaskShareStatus.Requested && mayAnswer(task, p))
          .map((p) => ({ task, permission: p })),
      )
    : [];

  return (
    <>
      <p className="u-muted">{t('tasks.lead')}</p>
      <UiInlineAlert>{t('tasks.note')}</UiInlineAlert>
      <UiStatGrid
        label={t('tasks.stats')}
        items={[
          { id: 'tasks', value: tasks.length, label: t('tasks.stat.tasks') },
          { id: 'active', value: count(TaskStatus.Active), label: t('tasks.status.active') },
          { id: 'share', value: count(TaskStatus.WaitingShare), label: t('tasks.status.waitingShare') },
          { id: 'owners', value: count(TaskStatus.WaitingOwners), label: t('tasks.status.waitingOwners') },
        ]}
      />

      {isDataOwner && (
        <UiSection card icon={IconName.Inbox} title={t('tasks.requests')} lead={t('tasks.requestsLead')}>
          {requests.length === 0 ? (
            <UiEmptyState icon={IconName.Check} text={t('tasks.noRequests')} />
          ) : (
            <UiRowList
              rows={requests.map(({ task, permission }) => {
                const p = findPermission(permission);
                const requestedAt = task.shares.find((s) => s.permission === permission)?.requestedAt;
                return {
                  id: `${task.id}|${permission}`,
                  icon: IconName.Link,
                  title: t('tasks.requestTitle', { domain: t(DOMAIN_LABEL[task.domain]), permission: p ? local(p.name) : permission }),
                  to: routeTo(RoutePath.Task, { id: task.id }),
                  meta: <><UiTag>{task.id}</UiTag> {requestedAt && t('tasks.requestedAt', { date: formatDateTime(requestedAt) })}</>,
                  end: <UiBadge tone={UiTone.Warning}>{t('task.share.requested')}</UiBadge>,
                };
              })}
            />
          )}
        </UiSection>
      )}

      <DataTable<TaskDetail>
        caption={t('tasks.list')}
        rows={tasks}
        rowKey={(task) => task.id}
        columns={[
          { id: 'id', header: t('tasks.col.id'), rowHeader: true, primary: true, cell: (task) => <Link to={routeTo(RoutePath.Task, { id: task.id })} dir="ltr">{task.id}</Link>, sortValue: (task) => task.id },
          { id: 'name', header: t('tasks.col.name'), cell: (task) => local(task.name), sortValue: (task) => local(task.name) },
          { id: 'domain', header: t('services.filter.domain'), cell: (task) => t(DOMAIN_LABEL[task.domain]) },
          { id: 'source', header: t('tasks.col.source'), cell: (task) => <span className="svc-key" dir="ltr">{task.registeredBy} {task.version}</span>, sortValue: (task) => task.registeredBy },
          { id: 'required', header: t('tasks.col.required'), cell: (task) => task.requires.length, sortValue: (task) => task.requires.length },
          {
            id: 'cross',
            header: t('tasks.col.domains'),
            cell: (task) => [...new Set(task.requires.map(domainOf))].map((d) => t(DOMAIN_LABEL[d])).join(t('common.listSeparator')),
          },
          {
            id: 'status',
            header: t('services.col.status'),
            cell: (task) => <UiBadge tone={TASK_STATUS[statusOf(task)].tone}>{t(TASK_STATUS[statusOf(task)].label)}</UiBadge>,
            sortValue: (task) => t(TASK_STATUS[statusOf(task)].label),
          },
        ]}
      />
    </>
  );
}

/** Wireframe B-11, one task: permissions with their owning domain and share status, audiences, screens and roles. */
export function TaskPage() {
  const { t, local, formatDateTime } = useI18n();
  const { id = '' } = useParams();
  const { findTask, findPermission, rolesUsingTask } = useServiceCatalogue();
  const shares = useTaskShares();
  const { shareOf, statusOf, decide } = shares;
  const { can } = usePermission();
  const { inScope } = useAdminScope();
  const { notify } = useToast();
  const [manifestOpen, setManifestOpen] = useState(false);
  const task = findTask(id);
  const back = <UiButton variant={UiButtonVariant.Ghost} icon={IconName.ArrowStart} to={`${RoutePath.Services}?tab=${ServicesTab.Tasks}`}>{t('task.back')}</UiButton>;

  if (!task) {
    return <Page title={t('common.notFound')} actions={back}><UiEmptyState icon={IconName.Alert} text={t('common.notFound.text')} /></Page>;
  }

  const status = statusOf(task);
  const roles = rolesUsingTask(task.id);
  const requirements: TaskRequirement[] = [
    ...task.requires.map((p) => ({ permission: p, required: true, domain: domainOf(p), share: shareOf(task, p) })),
    ...task.optional.map((p) => ({ permission: p, required: false, domain: domainOf(p), share: shareOf(task, p) })),
  ];
  // The data owner of the permission's domain answers the request (AS-TSK-04); the owner's own tasks never ask.
  // The request is an item of the approvals inbox; answering here is the same store decision (maker-checker included).
  const mayAnswer = (r: TaskRequirement): boolean =>
    r.share === TaskShareStatus.Requested && r.domain !== task.domain && inScope(r.domain) && can(PageKey.AdminTasks, ActionType.ApproveShare) && shares.mayAnswer(task, r.permission);

  const answer = (r: TaskRequirement, approve: boolean): void => {
    if (!decide(task, r.permission, approve ? TaskShareStatus.Approved : TaskShareStatus.Refused, t('wiring.share.refusedNote'))) return;
    const p = findPermission(r.permission);
    const values = { permission: p ? local(p.name) : r.permission, domain: t(DOMAIN_LABEL[task.domain]) };
    notify(approve ? t('task.share.approvedToast', values) : t('task.share.refusedToast', values), approve ? UiTone.Success : UiTone.Warning);
  };

  const row = (r: TaskRequirement): UiRow => {
    const p = findPermission(r.permission);
    const share = TASK_SHARE_STATUS[r.share];
    return {
      id: r.permission,
      icon: r.domain === task.domain ? IconName.Key : IconName.Link,
      title: p ? local(p.name) : <UiTag>{r.permission}</UiTag>,
      meta: <><UiTag>{r.permission}</UiTag> {t('task.ownedBy', { domain: t(DOMAIN_LABEL[r.domain]) })}</>,
      end: (
        <span className="u-cluster">
          <UiBadge tone={share.tone}>{t(share.label)}</UiBadge>
          {(() => {
            const item = r.share === TaskShareStatus.Requested ? shares.itemOf(task, r.permission) : undefined;
            return item ? (
              <UiButton size={UiButtonSize.Sm} variant={UiButtonVariant.Ghost} icon={IconName.Inbox} to={routeTo(RoutePath.Approval, { id: item.id })}>{t('wiring.openApproval', { id: item.id })}</UiButton>
            ) : null;
          })()}
          {mayAnswer(r) && (
            <>
              <UiButton size={UiButtonSize.Sm} icon={IconName.Check} onClick={() => answer(r, true)}>{t('task.share.approve')}</UiButton>
              <UiButton size={UiButtonSize.Sm} variant={UiButtonVariant.Danger} icon={IconName.Close} onClick={() => answer(r, false)}>{t('task.share.refuse')}</UiButton>
            </>
          )}
        </span>
      ),
    };
  };

  const required = requirements.filter((r) => r.required);
  const optional = requirements.filter((r) => !r.required);
  const refused = requirements.some((r) => r.share === TaskShareStatus.Refused);

  return (
    <Page
      title={local(task.name)}
      lead={t('task.lead')}
      source="Wireframe B-11 · AS-TSK-01..11"
      actions={
        <span className="u-cluster">
          {back}
          <UiButton variant={UiButtonVariant.Secondary} icon={IconName.Eye} onClick={() => setManifestOpen(true)}>{t('task.viewManifest')}</UiButton>
        </span>
      }
    >
      <UiSection card icon={IconName.Clipboard} title={t('task.about')}>
        <UiKeyValue
          items={[
            { id: 'id', label: t('tasks.col.id'), value: <UiTag>{task.id}</UiTag> },
            { id: 'domain', label: t('services.filter.domain'), value: t(DOMAIN_LABEL[task.domain]) },
            { id: 'source', label: t(task.sourceKind === TaskSourceKind.Bff ? 'task.source.bff' : 'task.source.service'), value: <span className="svc-key" dir="ltr">{task.registeredBy}</span> },
            { id: 'version', label: t('services.version'), value: <span dir="ltr">{task.version}</span> },
            { id: 'registered', label: t('services.registeredAt'), value: formatDateTime(task.registeredAt) },
            { id: 'status', label: t('services.col.status'), value: <UiBadge tone={TASK_STATUS[status].tone}>{t(TASK_STATUS[status].label)}</UiBadge> },
          ]}
        />
        {task.sourceKind === TaskSourceKind.Service && <UiInlineAlert>{t('task.composite')}</UiInlineAlert>}
        {status === TaskStatus.WaitingShare && <UiInlineAlert tone={UiTone.Warning}>{t(refused ? 'task.waitingShareRefused' : 'task.waitingShareText')}</UiInlineAlert>}
        {task.pending && (
          <UiInlineAlert tone={UiTone.Warning}>
            <p>{t('task.pendingText', { version: task.pending.version, current: task.version, since: formatDateTime(task.pending.since) })}</p>
            <p className="svc-reg__links">
              {t('task.pendingAdds')}
              {task.pending.adds.map((k) => { const p = findPermission(k); return <UiTag key={k}>{p ? `${local(p.name)} (${k})` : k}</UiTag>; })}
            </p>
            <p className="svc-reg__links">
              {t('task.pendingRoles')}
              {task.pending.roles.map((rid) => { const role = roles.find((r) => r.id === rid); return <Link key={rid} to={routeTo(RoutePath.Role, { id: rid })}>{role ? local(role.name) : rid}</Link>; })}
            </p>
          </UiInlineAlert>
        )}
      </UiSection>

      <UiSection card icon={IconName.Key} title={t('task.required', { count: required.length })} lead={t('task.requiredLead')}>
        <UiRowList rows={required.map(row)} />
      </UiSection>

      <UiSection card icon={IconName.Key} title={t('task.optional', { count: optional.length })} lead={t('task.optionalLead')}>
        {optional.length === 0 ? <UiEmptyState icon={IconName.Check} text={t('task.noOptional')} /> : <UiRowList rows={optional.map(row)} />}
      </UiSection>

      <TaskCompositeDeclaration taskId={task.id} domain={task.id.split('.')[0] ?? ''} requires={task.requires} />

      <div className="svc-reg__diff">
        <UiSection card icon={IconName.Grid} title={t('task.screens')}>
          <p className="u-cluster">{task.screens.map((s) => <UiTag key={s}>{s}</UiTag>)}</p>
        </UiSection>
        <UiSection card icon={IconName.Shield} title={t('task.audiences')} lead={t('task.audiencesLead')}>
          <p className="u-cluster">{task.audiences.map((a) => <UiTag key={a}>{a}</UiTag>)}</p>
        </UiSection>
      </div>

      <UiSection card icon={IconName.Users} title={t('task.roles', { count: roles.length })}>
        {roles.length === 0 ? (
          <UiEmptyState icon={IconName.Users} text={t('task.noRoles')} />
        ) : (
          <UiRowList
            rows={roles.map((r) => ({
              id: r.id,
              icon: IconName.Users,
              title: local(r.name),
              to: routeTo(RoutePath.Role, { id: r.id }),
              meta: <><UiTag>{r.id}</UiTag> {t(DOMAIN_LABEL[r.domain])}</>,
            }))}
          />
        )}
      </UiSection>

      <RegistrationManifestDialog
        open={manifestOpen}
        onClose={() => setManifestOpen(false)}
        title={t('task.manifest.title', { id: task.id })}
        subtitle={t('task.manifest.subtitle', { source: task.registeredBy, version: task.version })}
        value={buildTaskManifest(task)}
      />
    </Page>
  );
}
