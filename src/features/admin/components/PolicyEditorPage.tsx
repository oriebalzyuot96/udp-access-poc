import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { DOMAIN_LABEL } from '../../../core/authz/constants/labels.constants';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import { Domain } from '../../../core/data/enums/domain.enum';
import { useApprovalActions } from '../../../core/data/hooks/use-approval-actions.hook';
import { nowIso, useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { useSession } from '../../../core/session/providers/SessionProvider';
import {
  IconName, UiBadge, UiButton, UiButtonVariant, UiCheckbox, UiDropdown, UiEmptyState, UiInlineAlert, UiInput, UiKeyValue, UiPageSkeleton, UiRadioGroup, UiSection,
  UiTag, UiTone, useToast,
} from '../../../shared/ui';
import { Page } from '../../layout/components/Page';
import { POLICY_LABELS } from '../constants/policy-labels.constants';
import { PolicyEffect } from '../enums/policy-effect.enum';
import { PolicyStatus } from '../enums/policy-status.enum';
import { usePolicies } from '../hooks/use-policies.hook';
import type { PolicyDefinition } from '../interfaces/policy-definition.interface';
import type { PolicyIssue } from '../interfaces/policy-issue.interface';
import type { PolicyTestResult } from '../interfaces/policy-test-result.interface';
import { latestApproval } from '../utils/latest-approval.util';
import { policyApprovalInput } from '../utils/policy-approval-input.util';
import { evaluatePolicy } from '../utils/policy-evaluate.util';
import { policyIsListPermission } from '../utils/policy-is-list-permission.util';
import { policyIssues } from '../utils/policy-issues.util';
import { policyLatestVersions } from '../utils/policy-latest-versions.util';
import { policyNextId } from '../utils/policy-next-id.util';
import { policySubject } from '../utils/policy-subject.util';
import { policyUsedAttributes } from '../utils/policy-used-attributes.util';
import { PolicyAttributeList } from './PolicyAttributeList';
import { PolicyConditionsEditor } from './PolicyConditionsEditor';
import { PolicyTestCasesEditor } from './PolicyTestCasesEditor';

/** Wireframe B-14: define a policy as B.4 describes it, without code (SRS-SS-AUTHZ B.6.14, AS-DEC-07). */
export function PolicyEditorPage() {
  const { t } = useI18n();
  const { id } = useParams();
  const { versions } = usePolicies();
  const { can } = usePermission();
  const { inScope, domains } = useAdminScope();

  if (!versions) return <Page title={t('policy.title')}><UiPageSkeleton label={t('loader.page')} /></Page>;
  const latest = id ? policyLatestVersions(versions).find((p) => p.id === id) : undefined;
  if (id && (!latest || !inScope(latest.domain))) {
    return <Page title={t('common.notFound')}><UiEmptyState icon={IconName.Alert} text={t('common.notFound.text')} /></Page>;
  }
  if (!latest && !can(PageKey.AdminPolicies, ActionType.Create)) {
    return <Page title={t('policy.title')}><UiEmptyState icon={IconName.Lock} text={t('policy.noCreate')} /></Page>;
  }
  const blankDomain = (domains ?? Object.values(Domain))[0] ?? Domain.Platform;
  const initial: PolicyDefinition = latest ?? {
    id: '', version: 1, name: { en: '', ar: '' }, domain: blankDomain, appliesTo: [], effect: PolicyEffect.AllowOnlyWhen, groups: [],
    message: { en: '', ar: '' }, tests: [], status: PolicyStatus.Draft, updatedAt: nowIso(), updatedBy: null,
  };
  // The status follows the approvals inbox; a decision there opens the version again with its new status.
  return <PolicyEditor key={latest ? `${latest.id}@${latest.version}@${latest.status}` : 'new'} initial={initial} isNew={!latest} />;
}

function PolicyEditor({ initial, isNew }: { initial: PolicyDefinition; isNew: boolean }) {
  const { t, local, formatDateTime } = useI18n();
  const { data, sel, approvals } = useAccessStore();
  const { submitApproval } = useApprovalActions();
  const { person } = useSession();
  const { can } = usePermission();
  const { inScope, domains } = useAdminScope();
  const { notify } = useToast();
  const navigate = useNavigate();
  const { versions, save } = usePolicies();
  const [draft, setDraft] = useState<PolicyDefinition>(initial);
  const [results, setResults] = useState<Record<string, PolicyTestResult> | null>(null);
  const [issues, setIssues] = useState<PolicyIssue[]>([]);

  const canEdit = isNew ? can(PageKey.AdminPolicies, ActionType.Create) : can(PageKey.AdminPolicies, ActionType.Edit) && inScope(draft.domain);
  const editable = canEdit && draft.status === PolicyStatus.Draft;
  const listOnly = draft.appliesTo.some(policyIsListPermission);
  const domainPermissions = data.permissions.filter((p) => p.key.startsWith(`${draft.domain}:`));
  const attributes = policyUsedAttributes(draft.groups);
  const published = !isNew && draft.status !== PolicyStatus.Published ? (versions ?? []).find((p) => p.id === draft.id && p.status === PolicyStatus.Published) : undefined;
  const item = draft.id ? latestApproval(approvals, ApprovalKind.Policy, policySubject(draft)) : undefined;
  const sentBack = item && draft.status === PolicyStatus.Draft && item.status !== ApprovalStatus.Waiting && item.status !== ApprovalStatus.Approved ? item : undefined;
  const sentBackNote = sentBack ? [...sentBack.history].reverse().find((h) => h.note)?.note : null;

  /** Any change to what the policy decides makes earlier test results stale. */
  const update = (patch: Partial<PolicyDefinition>): void => {
    setDraft((d) => ({ ...d, ...patch }));
    if ('groups' in patch || 'effect' in patch || 'tests' in patch) setResults(null);
    setIssues([]);
  };

  const runTests = (): void => {
    const next = Object.fromEntries(
      draft.tests.map((x) => {
        const actual = evaluatePolicy(draft, x.inputs);
        return [x.id, { actual, pass: actual === x.expected }];
      }),
    );
    setResults(next);
    const failed = draft.tests.filter((x) => !next[x.id]?.pass).length;
    notify(failed ? t('policy.toast.testsFailed', { failed }) : t('policy.toast.testsPassed'), failed ? UiTone.Danger : UiTone.Success);
  };

  const store = (status: PolicyStatus): PolicyDefinition => {
    const policy: PolicyDefinition = { ...draft, id: draft.id || policyNextId(draft.domain, versions ?? []), status, updatedAt: nowIso(), updatedBy: person?.id ?? null };
    save(policy);
    setDraft(policy);
    if (isNew) navigate(routeTo(RoutePath.Policy, { id: policy.id }), { replace: true });
    return policy;
  };

  const saveDraft = (): void => {
    const found = policyIssues(draft, results, false);
    setIssues(found);
    if (found.length) return notify(t('policy.toast.fix'), UiTone.Warning);
    const saved = store(PolicyStatus.Draft);
    notify(t('policy.toast.saved', { id: saved.id, version: saved.version }), UiTone.Success);
  };

  const submit = (): void => {
    const found = policyIssues(draft, results, true);
    setIssues(found);
    if (found.length) return notify(t('policy.toast.notReady'), UiTone.Warning);
    // The version waits in the approvals inbox (B.5); its status here follows the item.
    const saved = store(PolicyStatus.InApproval);
    submitApproval(policyApprovalInput(saved, published, data.permissions));
    notify(t('policy.toast.submitted', { id: saved.id, version: saved.version }), UiTone.Success);
  };

  const newVersion = (): void => {
    const next: PolicyDefinition = {
      ...draft, version: draft.version + 1, status: PolicyStatus.Draft, updatedAt: nowIso(), updatedBy: person?.id ?? null,
    };
    save(next);
    notify(t('policy.toast.newVersion', { id: next.id, version: next.version }), UiTone.Info);
  };

  const updater = sel.findPerson(draft.updatedBy);
  const domainOptions = (domains ?? Object.values(Domain)).map((d) => ({ value: d, label: t(DOMAIN_LABEL[d]) }));
  const title = isNew && !draft.id ? t('policy.newTitle') : `${draft.id} v${draft.version}`;

  return (
    <Page
      title={title}
      lead={t('policy.lead')}
      source="Wireframe B-14"
      actions={
        <div className="u-cluster">
          <UiButton to={RoutePath.Policies} variant={UiButtonVariant.Ghost} icon={IconName.ArrowStart}>{t('policy.back')}</UiButton>
          {canEdit && draft.status === PolicyStatus.Published && can(PageKey.AdminPolicies, ActionType.Create) && (
            <UiButton icon={IconName.Plus} onClick={newVersion}>{t('policy.newVersion')}</UiButton>
          )}
        </div>
      }
    >
      <div className="u-stack">
        <UiKeyValue
          items={[
            { id: 'status', label: t('policies.col.status'), value: <UiBadge tone={POLICY_LABELS.statusTone[draft.status]}>{t(POLICY_LABELS.status[draft.status])}</UiBadge> },
            { id: 'domain', label: t('policies.col.domain'), value: t(DOMAIN_LABEL[draft.domain]) },
            ...(isNew ? [] : [{ id: 'updated', label: t('policy.updated'), value: `${formatDateTime(draft.updatedAt)} · ${updater ? local(updater.name) : '—'}` }]),
          ]}
        />
        {!editable && !isNew && (
          <UiInlineAlert tone={UiTone.Info} icon={IconName.Lock}>
            {draft.status === PolicyStatus.InApproval
              ? t('policy.readOnly.inApproval')
              : draft.status === PolicyStatus.Published
                ? t(canEdit ? 'policy.readOnly.publishedCanEdit' : 'policy.readOnly.published')
                : draft.status === PolicyStatus.Retired
                  ? t('policy.readOnly.retired')
                  : t('policy.readOnly.noEdit')}
          </UiInlineAlert>
        )}
        {item && draft.status === PolicyStatus.InApproval && (
          <UiInlineAlert tone={UiTone.Info} icon={IconName.Inbox}>
            {t('wiring.policy.inInbox')}{' '}
            <UiButton to={routeTo(RoutePath.Approval, { id: item.id })} variant={UiButtonVariant.Ghost} icon={IconName.ArrowEnd}>{t('wiring.openApproval', { id: item.id })}</UiButton>
          </UiInlineAlert>
        )}
        {sentBack && (
          <UiInlineAlert tone={UiTone.Warning} icon={IconName.Edit}>
            {t(sentBack.status === ApprovalStatus.Withdrawn ? 'wiring.sentBack.withdrawn' : sentBack.status === ApprovalStatus.Rejected ? 'wiring.sentBack.rejected' : 'wiring.sentBack.changes')}
            {sentBackNote ? ` «${local(sentBackNote)}»` : ''}
          </UiInlineAlert>
        )}
        {published && draft.status !== PolicyStatus.Retired && (
          <UiInlineAlert tone={UiTone.Info}>{t('policy.publishedStays', { version: published.version })}</UiInlineAlert>
        )}
        <UiInlineAlert tone={UiTone.Neutral} icon={IconName.Shield}>{t('policy.narrowOnly')}</UiInlineAlert>

        <UiSection title={t('policy.section.details')} icon={IconName.Sliders} card>
          <div className="policy-form-grid">
            <UiInput label={t('policy.nameEn')} placeholder={t('ph.policyNameEn')} lang="en" dir="ltr" required readOnly={!editable} value={draft.name.en} onChange={(en) => update({ name: { ...draft.name, en } })} />
            <UiInput label={t('policy.nameAr')} placeholder={t('ph.policyNameAr')} lang="ar" dir="rtl" required readOnly={!editable} value={draft.name.ar} onChange={(ar) => update({ name: { ...draft.name, ar } })} />
          </div>
          {editable && isNew && domainOptions.length > 1 && (
            <UiDropdown label={t('policies.col.domain')} options={domainOptions} value={draft.domain} onChange={(d) => update({ domain: d as Domain, appliesTo: [] })} />
          )}
          {editable ? (
            <UiRadioGroup
              label={t('policies.col.effect')}
              showLabel
              options={Object.values(PolicyEffect).map((e) => ({ value: e, label: t(POLICY_LABELS.effect[e]), hint: t(e === PolicyEffect.AllowOnlyWhen ? 'policy.effect.allowHint' : 'policy.effect.denyHint') }))}
              value={draft.effect}
              onChange={(effect) => update({ effect })}
            />
          ) : (
            <UiKeyValue items={[{ id: 'effect', label: t('policies.col.effect'), value: t(POLICY_LABELS.effect[draft.effect]) }]} />
          )}
        </UiSection>

        <UiSection title={t('policy.section.appliesTo')} icon={IconName.Key} lead={t('policy.appliesToLead')} card>
          {editable ? (
            <ul className="policy-permissions" aria-label={t('policy.section.appliesTo')}>
              {domainPermissions.map((p) => (
                <li key={p.key}>
                  <UiCheckbox
                    label={<span>{local(p.name)} <UiTag>{p.key}</UiTag></span>}
                    end={policyIsListPermission(p.key) ? <UiBadge tone={UiTone.Info}>{t('policy.listPermission')}</UiBadge> : undefined}
                    checked={draft.appliesTo.includes(p.key)}
                    onChange={(on) => update({ appliesTo: on ? [...draft.appliesTo, p.key] : draft.appliesTo.filter((k) => k !== p.key) })}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <ul className="u-cluster" aria-label={t('policy.section.appliesTo')}>
              {draft.appliesTo.map((k) => {
                const p = data.permissions.find((x) => x.key === k);
                return <li key={k}>{p ? `${local(p.name)} ` : ''}<UiTag>{k}</UiTag></li>;
              })}
            </ul>
          )}
          {listOnly && <UiInlineAlert tone={UiTone.Info}>{t('policy.listNote')}</UiInlineAlert>}
        </UiSection>

        <UiSection title={t('policy.section.conditions')} icon={IconName.Filter} lead={t('policy.conditionsLead')} card>
          <PolicyConditionsEditor groups={draft.groups} listOnly={listOnly} onChange={editable ? (groups) => update({ groups }) : undefined} />
        </UiSection>

        <UiSection title={t('policy.attrs.title')} icon={IconName.List} lead={t('policy.attrs.lead')} card collapsible defaultOpen={false} toggleLabel={(open) => `${t(open ? 'common.hide' : 'common.show')} ${t('policy.attrs.title')}`}>
          <PolicyAttributeList listOnly={listOnly} />
        </UiSection>

        <UiSection title={t('policy.section.message')} icon={IconName.Info} lead={t('policy.messageLead')} card>
          <div className="policy-form-grid">
            <UiInput label={t('policy.messageEn')} placeholder={t('ph.policyMessageEn')} lang="en" dir="ltr" required readOnly={!editable} value={draft.message.en} onChange={(en) => update({ message: { ...draft.message, en } })} />
            <UiInput label={t('policy.messageAr')} placeholder={t('ph.policyMessageAr')} lang="ar" dir="rtl" required readOnly={!editable} value={draft.message.ar} onChange={(ar) => update({ message: { ...draft.message, ar } })} />
          </div>
        </UiSection>

        <UiSection title={t('policy.section.tests')} icon={IconName.Flask} lead={t('policy.testsLead')} card>
          <PolicyTestCasesEditor tests={draft.tests} attributes={attributes} results={results} onRun={runTests} onChange={editable ? (tests) => update({ tests }) : undefined} />
        </UiSection>

        {issues.length > 0 && (
          <UiInlineAlert tone={UiTone.Warning} live>
            <p>{t('policy.issuesTitle')}</p>
            <ul>
              {issues.map((x, i) => <li key={`${x.key}-${i}`}>{t(x.key, x.params)}</li>)}
            </ul>
          </UiInlineAlert>
        )}

        {editable && (
          <div className="u-cluster">
            <UiButton variant={UiButtonVariant.Secondary} icon={IconName.Check} onClick={saveDraft}>{t('policy.saveDraft')}</UiButton>
            <UiButton icon={IconName.Send} onClick={submit}>{t('policy.submit')}</UiButton>
          </div>
        )}
      </div>
    </Page>
  );
}
