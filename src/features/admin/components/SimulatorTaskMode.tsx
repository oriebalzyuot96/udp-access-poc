import { useMemo, useState } from 'react';
import { DOMAIN_LABEL } from '../../../core/authz/constants/labels.constants';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { MessageAudience } from '../../../core/authz/enums/message-audience.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { useUserMessage } from '../../../core/authz/hooks/use-user-message.hook';
import type { TaskCheckRow } from '../../../core/authz/interfaces/task-check-row.interface';
import { checkTask } from '../../../core/authz/services/task-check.service';
import { audienceOf } from '../../../core/authz/utils/message-audience.util';
import type { Domain } from '../../../core/data/enums/domain.enum';
import { Portal } from '../../../core/data/enums/portal.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { assuranceKey } from '../../../core/data/utils/assurance-label.util';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { DataTable } from '../../layout/components/DataTable';
import { PageSplit } from '../../layout/components/Page';
import { cx, IconName, UiBadge, UiButton, UiDropdown, UiIcon, UiInlineAlert, UiSection, UiSegmented, UiTag, UiTone, useToast } from '../../../shared/ui';
import { useSimulatorAudit } from '../hooks/use-simulator-audit.hook';
import type { SimulatorTask } from '../interfaces/simulator-task.interface';
import type { SimulatorTaskRequest } from '../interfaces/simulator-task-request.interface';

const SELF = 'self';

/** Wireframe B-16: check a whole business task at once, as the BFF does before a screen opens (AS-TSK-09). */
export function SimulatorTaskMode({ initialPersonId, initialActingFor }: { initialPersonId: string | null; initialActingFor: string | null }) {
  const { t, local } = useI18n();
  const { data, sel, roles, settings } = useAccessStore();
  const { can } = usePermission();
  const { inScope } = useAdminScope();
  const { notify } = useToast();
  const log = useSimulatorAudit();
  const messages = useUserMessage();

  const tasks = (data.tasks as SimulatorTask[]).filter((task) => inScope(task.domain));
  const [personId, setPersonId] = useState(() => (initialPersonId && sel.findPerson(initialPersonId) ? initialPersonId : (data.people[6]?.id ?? data.people[0]?.id ?? '')));
  const [taskId, setTaskId] = useState(tasks[0]?.id ?? '');
  const [portal, setPortal] = useState<Portal>(() => (sel.findPerson(initialPersonId)?.population === UserPopulation.Customer ? Portal.Public : Portal.Admin));
  const [actingFor, setActingFor] = useState<string>(initialActingFor ?? SELF);
  const [request, setRequest] = useState<SimulatorTaskRequest | null>(null);
  const person = sel.findPerson(personId);

  const result = useMemo(() => {
    if (!request) return null;
    const who = sel.findPerson(request.personId);
    const task = (data.tasks as SimulatorTask[]).find((x) => x.id === request.taskId);
    if (!who || !task) return null;
    const check = checkTask(who, { required: task.requires, optional: task.optional ?? [] }, request.portal, request.actingFor, { data, sel, roles, policyBundle: settings.decision.policyBundle });
    return { who, task, check };
  }, [request, data, sel, roles, settings.decision.policyBundle]);

  const run = (): void => {
    if (!person || !taskId) return;
    const next: SimulatorTaskRequest = { personId: person.id, taskId, portal, actingFor: person.population === UserPopulation.Customer && actingFor !== SELF ? actingFor : null };
    setRequest(next);
    log(person.id, [`task:${taskId}`, portal, next.actingFor ?? SELF].join(' · '));
    notify(t('simulator.ran'), UiTone.Info);
  };

  const roleName = (id: string): string => { const r = sel.findRole(id); return r ? local(r.name) : id; };
  const audience = request ? audienceOf(request.portal) : MessageAudience.Staff;
  const message = result?.check.failure ? messages.forFailure(result.check.failure, audience) : null;

  return (
    <PageSplit>
      <div className="u-stack">
        <UiSection title={t('simulator.task.request')} icon={IconName.Clipboard} card>
          <UiDropdown
            label={t('simulator.person')}
            value={personId}
            onChange={(v) => {
              setPersonId(v);
              setActingFor(SELF);
              const p = sel.findPerson(v);
              if (p) setPortal(p.population === UserPopulation.Customer ? Portal.Public : Portal.Admin);
            }}
            options={data.people.map((p) => ({ value: p.id, label: local(p.name), hint: t(p.population === UserPopulation.Staff ? 'simulator.staff' : 'simulator.customer') + ' · ' + t(assuranceKey(p.assurance)) }))}
          />
          <UiDropdown
            label={t('simulator.task.task')}
            value={taskId}
            onChange={setTaskId}
            options={tasks.map((task) => ({ value: task.id, label: local(task.name), hint: t(DOMAIN_LABEL[task.domain]) }))}
          />
          <span className="ui-field__label">{t('simulator.portal')}</span>
          <UiSegmented
            label={t('simulator.portal')}
            value={portal}
            onChange={setPortal}
            options={[
              { value: Portal.Admin, label: t('simulator.portal.admin') },
              { value: Portal.Public, label: t('simulator.portal.public') },
            ]}
          />
          {person?.population === UserPopulation.Customer && (
            <UiDropdown
              label={t('simulator.actingFor')}
              value={actingFor}
              onChange={setActingFor}
              options={[{ value: SELF, label: t('portal.self') }, ...data.establishments.map((e) => ({ value: e.id, label: local(e.name), hint: e.licence }))]}
            />
          )}
        </UiSection>
        {can(PageKey.AdminSimulator, ActionType.Simulate) && (
          <UiButton icon={IconName.Play} onClick={run} disabled={!person || !taskId} fullWidth>{t('simulator.task.run')}</UiButton>
        )}
        <p className="simulator__note">{t('simulator.logged')}</p>
      </div>

      <div className="u-stack">
        {!result ? (
          <UiInlineAlert>{t('simulator.task.idle')}</UiInlineAlert>
        ) : (
          <>
            <div className={cx('verdict', result.check.allowed ? 'verdict--allow' : 'verdict--deny')} role="status" aria-live="polite">
              <UiIcon name={result.check.allowed ? IconName.CheckCircle : IconName.XCircle} />
              <div className="verdict__text">
                <p className="verdict__title">{t(result.check.allowed ? 'simulator.task.opens' : 'simulator.task.blocked')}</p>
                <p>{t('simulator.task.summary', { person: local(result.who.name), task: local(result.task.name) })}</p>
              </div>
            </div>

            <UiSection title={t('simulator.userSees')} icon={IconName.User} lead={t(audience === MessageAudience.Staff ? 'simulator.userSees.staff' : 'simulator.userSees.customer')} card>
              <blockquote className="simulator__quote">{message ?? t('simulator.task.noMessage')}</blockquote>
            </UiSection>

            <UiSection title={t('simulator.task.permissions')} icon={IconName.Key} lead={t('simulator.task.permissionsLead')} card>
              <DataTable<TaskCheckRow>
                caption={t('simulator.task.permissions')}
                rows={result.check.rows}
                rowKey={(r) => r.permissionKey}
                columns={[
                  {
                    id: 'permission', rowHeader: true, header: t('simulator.task.col.permission'),
                    cell: (r) => <>{local(sel.findPermission(r.permissionKey)?.name ?? { en: r.permissionKey, ar: r.permissionKey })} <span dir="ltr"><UiTag>{r.permissionKey}</UiTag></span></>,
                  },
                  { id: 'need', header: t('simulator.task.col.need'), cell: (r) => <UiBadge tone={r.required ? UiTone.Info : UiTone.Neutral}>{t(r.required ? 'simulator.task.required' : 'simulator.task.optional')}</UiBadge> },
                  { id: 'domain', header: t('simulator.task.col.domain'), cell: (r) => (r.domain in DOMAIN_LABEL ? t(DOMAIN_LABEL[r.domain as Domain]) : r.domain) },
                  {
                    id: 'result', primary: true, header: t('simulator.task.col.result'),
                    cell: (r) => (
                      <>
                        <UiBadge tone={r.allowed ? UiTone.Success : r.required ? UiTone.Danger : UiTone.Warning}>{t(r.allowed ? 'simulator.task.held' : 'simulator.task.missing')}</UiBadge>
                        {r.reason && <span dir="ltr"> <UiTag>{r.reason}</UiTag></span>}
                      </>
                    ),
                  },
                  {
                    id: 'role', header: t('simulator.task.col.role'),
                    cell: (r) =>
                      r.grantedBy
                        ? roleName(r.grantedBy)
                        : r.wouldGrant.length
                          ? t('simulator.task.wouldGrant', { roles: r.wouldGrant.map((x) => local(x.name)).join(t('common.listSeparator')) })
                          : t('simulator.task.noRole'),
                  },
                ]}
              />
            </UiSection>
          </>
        )}
      </div>
    </PageSplit>
  );
}
