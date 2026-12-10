import { useMemo, useState } from 'react';
import { DOMAIN_LABEL, ROLE_STATUS_LABEL, STEP_LABEL } from '../../../core/authz/constants/labels.constants';
import { DecideMode } from '../../../core/authz/enums/decide-mode.enum';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { useUserMessage } from '../../../core/authz/hooks/use-user-message.hook';
import type { Decision } from '../../../core/authz/interfaces/decision.interface';
import type { DecisionContext } from '../../../core/authz/interfaces/decision-context.interface';
import { decide } from '../../../core/authz/services/decide.service';
import { grantsOf } from '../../../core/authz/services/grants.service';
import { applyWhatIfRole } from '../../../core/authz/services/what-if.service';
import { audienceOf } from '../../../core/authz/utils/message-audience.util';
import { MessageAudience } from '../../../core/authz/enums/message-audience.enum';
import { DecisionStep } from '../../../core/data/enums/decision-step.enum';
import { Portal } from '../../../core/data/enums/portal.enum';
import { RoleStatus } from '../../../core/data/enums/role-status.enum';
import { StepResult } from '../../../core/data/enums/step-result.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { assuranceKey } from '../../../core/data/utils/assurance-label.util';
import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { PageSplit } from '../../layout/components/Page';
import {
  cx, IconName, UiBadge, UiButton, UiButtonVariant, UiDropdown, UiIcon, UiInlineAlert, UiRowList, UiSection, UiSegmented, UiTag, UiToggle, UiTone, useToast,
} from '../../../shared/ui';
import type { UdpRecord } from '../../../core/data/interfaces/udp-record.interface';
import { ResourceFieldMask } from '../enums/resource-field-mask.enum';
import type { ResourceField } from '../interfaces/resource-field.interface';
import { maskValue } from '../utils/mask-value.util';
import { personExportCsv } from '../utils/person-export-csv.util';
import { PolicyStatus } from '../enums/policy-status.enum';
import { Verdict } from '../enums/verdict.enum';
import { usePolicies } from '../hooks/use-policies.hook';
import { useSimulatorAudit } from '../hooks/use-simulator-audit.hook';
import type { PolicyDefinition } from '../interfaces/policy-definition.interface';
import type { SimulatorRequest } from '../interfaces/simulator-request.interface';
import { simulatorApplyDraftPolicy } from '../utils/simulator-draft-policy.util';
import { simulatorPolicyInputs } from '../utils/simulator-policy-inputs.util';
import { simulatorPolicyRef } from '../utils/simulator-policy-ref.util';
import { simulatorRemedy } from '../utils/simulator-remedy.util';
import { SimulatorStepList } from './SimulatorStepList';

const VERDICT_ICON: Record<Verdict, IconName> = {
  [Verdict.Allow]: IconName.CheckCircle,
  [Verdict.Deny]: IconName.XCircle,
  [Verdict.Unavailable]: IconName.Alert,
};

const VERDICT_LABEL: Record<Verdict, TranslationKey> = {
  [Verdict.Allow]: 'simulator.verdict.allow',
  [Verdict.Deny]: 'simulator.verdict.deny',
  [Verdict.Unavailable]: 'simulator.verdict.unavailable',
};

const SELF = 'self';
const NONE = '';

const verdictOf = (d: Decision): Verdict => (d.unavailable ? Verdict.Unavailable : d.allowed ? Verdict.Allow : Verdict.Deny);
const findDraft = (list: PolicyDefinition[], ref: string | null): PolicyDefinition | undefined => list.find((p) => simulatorPolicyRef(p) === ref);
/** AS-FLD-03 / UM-FR-046: the record exported as the person sees it, protected fields hidden as on screen. */
function exportRecordAsSeen(record: UdpRecord, masked: ResourceField[], who: string, header: string): void {
  const names = Object.keys(record.fields);
  personExportCsv(`${record.id}-${who}.csv`, [
    [header, ...names],
    [record.id, ...names.map((n) => { const f = masked.find((m) => m.name === n); return f ? maskValue(record.fields[n] ?? '', f.mask ?? ResourceFieldMask.Full) : (record.fields[n] ?? ''); })],
  ]);
}

const isFailure = (result: StepResult): boolean => result === StepResult.Fail || result === StepResult.Refuse;

/** Wireframe B-15: one person, one action, one record, one portal; every step, the message the user sees and what would allow it. */
export function SimulatorActionMode({ initialPersonId, initialActingFor, initialRoleId = null }: { initialPersonId: string | null; initialActingFor: string | null; initialRoleId?: string | null }) {
  const { t, local } = useI18n();
  const { data, sel, roles, settings } = useAccessStore();
  const { can } = usePermission();
  const { inScope } = useAdminScope();
  const { notify } = useToast();
  const log = useSimulatorAudit();
  const { versions } = usePolicies();

  const permissions = data.permissions.filter((p) => inScope(p.key.split(':')[0] ?? ''));
  const [personId, setPersonId] = useState(() => (initialPersonId && sel.findPerson(initialPersonId) ? initialPersonId : (data.people[6]?.id ?? data.people[0]?.id ?? '')));
  // ?role= (People > access): a draft or in-approval role becomes the what-if role; any role gives the permission to explain.
  const initialRole = initialRoleId ? sel.findRole(initialRoleId) : undefined;
  const initialWhatIf =
    !!initialRole && (initialRole.status === RoleStatus.Draft || initialRole.status === RoleStatus.Submitted) && initialRole.population === sel.findPerson(initialPersonId)?.population;
  const [permissionKey, setPermissionKey] = useState(() => {
    const fromRole = initialRole ? sel.rolePermissions(initialRole).find((k) => permissions.some((p) => p.key === k)) : undefined;
    return fromRole ?? permissions.find((p) => p.key === 'ah:vaccination:approve')?.key ?? permissions[0]?.key ?? '';
  });
  const [recordId, setRecordId] = useState('');
  const [portal, setPortal] = useState<Portal>(() => (sel.findPerson(initialPersonId)?.population === UserPopulation.Customer ? Portal.Public : Portal.Admin));
  const [actingFor, setActingFor] = useState<string>(initialActingFor ?? SELF);
  const [stale, setStale] = useState(false);
  const [draftRoleId, setDraftRoleId] = useState(() => (initialWhatIf && initialRole ? initialRole.id : NONE));
  const [draftPolicyRef, setDraftPolicyRef] = useState(NONE);
  const [request, setRequest] = useState<SimulatorRequest | null>(null);

  const person = sel.findPerson(personId);
  const resourceOf = (key: string): string => key.split(':').slice(0, 2).join(':');
  const records = data.records.filter((r) => r.resource === resourceOf(permissionKey));
  const record = records.find((r) => r.id === recordId) ?? records[0];

  // What-if candidates: roles and policy versions not yet published (Draft or In approval), open to the person.
  const draftRoles = roles.filter((r) => (r.status === RoleStatus.Draft || r.status === RoleStatus.Submitted) && r.population === person?.population);
  const draftPolicies = useMemo(() => (versions ?? []).filter((p) => p.status === PolicyStatus.Draft || p.status === PolicyStatus.InApproval), [versions]);

  const baseCtx = useMemo<DecisionContext>(() => ({ data, sel, roles, policyBundle: settings.decision.policyBundle }), [data, sel, roles, settings.decision.policyBundle]);

  const draftPolicyMessages = useMemo<Record<string, LocalText>>(() => {
    const draft = findDraft(draftPolicies, request?.draftPolicyRef ?? null);
    return draft ? { [draft.id]: draft.message } : {};
  }, [request, draftPolicies]);
  const messages = useUserMessage(draftPolicyMessages);

  const outcome = useMemo(() => {
    if (!request) return null;
    const subject = sel.findPerson(request.personId);
    const rec = data.records.find((r) => r.id === request.recordId);
    if (!subject || !rec) return null;
    const base = {
      permissionKey: request.permissionKey, record: rec, portal: request.portal, actingFor: request.actingFor, staleInputs: request.stale, mode: DecideMode.Explain,
    };
    const { ctx, person: who } = applyWhatIfRole(baseCtx, subject, request.draftRoleId);
    let decision = decide({ ...base, person: who }, ctx);
    const draft = findDraft(draftPolicies, request.draftPolicyRef);
    const draftApplies = Boolean(draft?.appliesTo.includes(request.permissionKey));
    if (draft && draftApplies) {
      const delegatedRoleId = request.actingFor ? (ctx.sel.activeDelegation(who.id, request.actingFor)?.roleId ?? null) : null;
      const scopes = grantsOf(who, ctx, delegatedRoleId).filter((g) => ctx.sel.rolePermissions(g.role).includes(request.permissionKey)).map((g) => g.scope);
      decision = simulatorApplyDraftPolicy(decision, draft, simulatorPolicyInputs(who, rec, request.portal, request.actingFor, scopes, sel.today));
    }
    const whatIf = Boolean(request.draftRoleId || draft);
    const baseline = whatIf ? decide({ ...base, person: subject }, baseCtx) : null;
    return { decision, baseline, record: rec, person: subject, draft, draftApplies };
  }, [request, baseCtx, data.records, sel, draftPolicies]);

  const run = (): void => {
    if (!person || !record) return;
    const next: SimulatorRequest = {
      personId: person.id, permissionKey, recordId: record.id, portal,
      actingFor: person.population === UserPopulation.Customer && actingFor !== SELF ? actingFor : null,
      stale, draftRoleId: draftRoleId || null, draftPolicyRef: draftPolicyRef || null,
    };
    setRequest(next);
    log(person.id, [permissionKey, record.id, portal, next.actingFor ?? SELF, next.draftRoleId ?? '', next.draftPolicyRef ?? ''].filter(Boolean).join(' · '));
    notify(t('simulator.ran'), UiTone.Info);
  };

  const roleName = (id: string): string => { const r = sel.findRole(id); return r ? local(r.name) : id; };
  const remedyDeps = outcome && {
    t, local, sel, record: outcome.record,
    policyName: (id: string) => (outcome.draft?.id === id ? outcome.draft.name : (versions ?? []).find((p) => p.id === id)?.name ?? data.policies.find((p) => p.id === id)?.name),
  };

  const failures = outcome?.decision.steps.filter((s) => isFailure(s.result)) ?? [];
  const verdict = outcome ? verdictOf(outcome.decision) : null;
  const audience = request ? audienceOf(request.portal) : MessageAudience.Staff;
  const message = outcome ? messages.forDecision(outcome.decision, audience) : null;
  const grantStep = outcome?.decision.steps.find((s) => s.step === DecisionStep.Grant);
  const scopeStep = outcome?.decision.steps.find((s) => s.step === DecisionStep.Scope);

  return (
    <PageSplit>
      <div className="u-stack">
        <UiSection title={t('simulator.request')} icon={IconName.Flask} card>
          <UiDropdown
            label={t('simulator.person')}
            value={personId}
            onChange={(v) => {
              setPersonId(v);
              setActingFor(SELF);
              setDraftRoleId(NONE);
              const p = sel.findPerson(v);
              if (p) setPortal(p.population === UserPopulation.Customer ? Portal.Public : Portal.Admin);
            }}
            options={data.people.map((p) => ({ value: p.id, label: local(p.name), hint: t(p.population === UserPopulation.Staff ? 'simulator.staff' : 'simulator.customer') + ' · ' + t(assuranceKey(p.assurance)) }))}
          />
          <UiDropdown
            label={t('simulator.permission')}
            value={permissionKey}
            onChange={(v) => { setPermissionKey(v); setRecordId(''); }}
            options={permissions.map((p) => ({ value: p.key, label: local(p.name), hint: p.key }))}
          />
          {records.length > 0 ? (
            <UiDropdown
              label={t('simulator.record')}
              value={record?.id ?? ''}
              onChange={setRecordId}
              options={records.map((r) => ({ value: r.id, label: local(r.title), hint: r.id }))}
            />
          ) : (
            <UiInlineAlert tone={UiTone.Warning}>{t('simulator.noRecord')}</UiInlineAlert>
          )}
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
          <UiToggle label={t('simulator.stale')} hint={t('simulator.stale.hint', { minutes: settings.decision.stalenessMinutes })} checked={stale} onChange={setStale} />
        </UiSection>

        <UiSection title={t('simulator.whatIf')} icon={IconName.Sliders} lead={t('simulator.whatIf.lead')} card>
          <UiDropdown
            label={t('simulator.whatIf.role')}
            value={draftRoleId}
            onChange={setDraftRoleId}
            emptyLabel={t('simulator.whatIf.none')}
            options={draftRoles.map((r) => ({ value: r.id, label: local(r.name), hint: t(ROLE_STATUS_LABEL[r.status]) }))}
          />
          <UiDropdown
            label={t('simulator.whatIf.policy')}
            value={draftPolicyRef}
            onChange={setDraftPolicyRef}
            emptyLabel={t('simulator.whatIf.none')}
            options={draftPolicies.map((p) => ({
              value: simulatorPolicyRef(p),
              label: local(p.name),
              hint: `${p.id} v${p.version} · ${t(p.status === PolicyStatus.Draft ? 'simulator.whatIf.draft' : 'simulator.whatIf.inApproval')}`,
            }))}
          />
        </UiSection>

        {can(PageKey.AdminSimulator, ActionType.Simulate) && (
          <UiButton icon={IconName.Play} onClick={run} disabled={!person || !record} fullWidth>{t('simulator.run')}</UiButton>
        )}
        <p className="simulator__note">{t('simulator.logged')}</p>
      </div>

      <div className="u-stack">
        {!outcome || !verdict || !remedyDeps ? (
          <UiInlineAlert>{t('simulator.idle')}</UiInlineAlert>
        ) : (
          <>
            {(request?.draftRoleId || outcome.draft) && (
              <UiInlineAlert tone={UiTone.Warning} icon={IconName.Sliders}>
                {t('simulator.whatIf.active', {
                  items: [
                    request?.draftRoleId ? roleName(request.draftRoleId) : null,
                    outcome.draft ? `${local(outcome.draft.name)} (v${outcome.draft.version})` : null,
                  ].filter(Boolean).join(t('common.listSeparator')),
                })}
                {outcome.baseline && ' ' + t('simulator.whatIf.baseline', { verdict: t(VERDICT_LABEL[verdictOf(outcome.baseline)]) })}
                {outcome.draft && !outcome.draftApplies && ' ' + t('simulator.whatIf.policyNotApplies')}
              </UiInlineAlert>
            )}

            <div className={cx('verdict', `verdict--${verdict}`)} role="status" aria-live="polite">
              <UiIcon name={VERDICT_ICON[verdict]} />
              <div className="verdict__text">
                <p className="verdict__title">{t(VERDICT_LABEL[verdict])}</p>
                <p>{t('simulator.summary', { person: local(outcome.person.name), record: local(outcome.record.title) })}</p>
                {failures.length > 1 && <p>{t('simulator.failures', { count: failures.length })}</p>}
              </div>
            </div>

            <UiSection title={t('simulator.userSees')} icon={IconName.User} lead={t(audience === MessageAudience.Staff ? 'simulator.userSees.staff' : 'simulator.userSees.customer')} card>
              <blockquote className="simulator__quote">{message ?? t('simulator.userSees.nothing')}</blockquote>
            </UiSection>

            {failures.length > 0 && (
              <UiSection title={t('simulator.allFailures')} icon={IconName.XCircle} lead={t('simulator.allFailures.lead')} card>
                <UiRowList
                  rows={failures.map((s) => ({
                    id: String(s.step),
                    icon: s.result === StepResult.Refuse ? IconName.Alert : IconName.XCircle,
                    title: t('simulator.step', { n: s.step, name: t(STEP_LABEL[s.step]) }),
                    meta: simulatorRemedy(s, remedyDeps) ?? undefined,
                    end: s.reason ? <span dir="ltr"><UiTag>{s.reason}</UiTag></span> : undefined,
                  }))}
                />
              </UiSection>
            )}

            {!outcome.decision.allowed && (
              <UiSection title={t('simulator.wouldAllow')} icon={IconName.Key} card>
                {scopeStep?.result === StepResult.Fail && outcome.decision.nearestRole && (
                  <UiInlineAlert>{t('simulator.nearestGrant', { role: roleName(outcome.decision.nearestRole) })}</UiInlineAlert>
                )}
                {grantStep?.result === StepResult.Fail && (
                  grantStep.evidence.length ? (
                    <UiRowList
                      label={t('simulator.rolesIncluding')}
                      rows={grantStep.evidence.map((id) => {
                        const r = sel.findRole(id);
                        return { id, icon: IconName.Shield, title: r ? local(r.name) : id, meta: r ? t(DOMAIN_LABEL[r.domain]) : undefined, end: <UiBadge tone={UiTone.Success}>{t('simulator.includes')}</UiBadge> };
                      })}
                    />
                  ) : (
                    <UiInlineAlert tone={UiTone.Warning}>{t('simulator.remedy.noRole')}</UiInlineAlert>
                  )
                )}
                {failures.every((s) => s.step !== DecisionStep.Grant && s.step !== DecisionStep.Scope) && <p>{t('simulator.wouldAllow.other')}</p>}
              </UiSection>
            )}

            {outcome.decision.allowed && outcome.decision.masked.length > 0 && (
              <UiInlineAlert tone={UiTone.Warning} icon={IconName.EyeOff}>
                {t('simulator.masked', { fields: outcome.decision.masked.map((f) => `${local(f.label)} (${f.permission})`).join(t('common.listSeparator')) })}
              </UiInlineAlert>
            )}
            {outcome.decision.allowed && outcome.record && Object.keys(outcome.record.fields).length > 0 && (
              <div className="u-cluster">
                <UiButton icon={IconName.Download} variant={UiButtonVariant.Secondary} onClick={() => exportRecordAsSeen(outcome.record, outcome.decision.masked as ResourceField[], local(outcome.person.name), t('delegations.sees.col.record'))}>{t('simulator.exportSeen')}</UiButton>
              </div>
            )}

            <UiSection title={t('simulator.trace')} icon={IconName.List} lead={t('simulator.traceLead')} card>
              <SimulatorStepList steps={outcome.decision.steps} remedy={(s) => simulatorRemedy(s, remedyDeps)} />
            </UiSection>
          </>
        )}
      </div>
    </PageSplit>
  );
}
