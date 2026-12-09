import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { DOMAIN_LABEL, SENSITIVITY_LABEL, SENSITIVITY_TONE } from '../../../core/authz/constants/labels.constants';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { AdminRole } from '../../../core/authz/enums/admin-role.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import { Domain } from '../../../core/data/enums/domain.enum';
import { useApprovalActions } from '../../../core/data/hooks/use-approval-actions.hook';
import { Sensitivity } from '../../../core/data/enums/sensitivity.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { useSession } from '../../../core/session/providers/SessionProvider';
import {
  IconName, UiBadge, UiButton, UiButtonVariant, UiCode, UiDialog, UiDialogPlacement, UiEmptyState, UiInlineAlert, UiKeyValue,
  UiPageSkeleton, UiRowList, UiSection, UiStatGrid, UiTone, useToast,
} from '../../../shared/ui';
import { DataTable } from '../../layout/components/DataTable';
import { Page, PageSplit } from '../../layout/components/Page';
import {
  BIRTHRIGHT_APPROVER_LABEL, BIRTHRIGHT_CHANGE_LABEL, BIRTHRIGHT_CHANGE_TONE, BIRTHRIGHT_SCOPE_LABEL, BIRTHRIGHT_STATUS_LABEL, BIRTHRIGHT_STATUS_TONE,
} from '../constants/birthright-labels.constants';
import { BirthrightApprover } from '../enums/birthright-approver.enum';
import { BirthrightChange } from '../enums/birthright-change.enum';
import { BirthrightStatus } from '../enums/birthright-status.enum';
import { SaviyntDomainMode } from '../enums/saviynt-domain-mode.enum';
import { useBirthrightData } from '../hooks/use-birthright-data.hook';
import { useBirthrightRules } from '../hooks/use-birthright-rules.hook';
import { useSaviynt } from '../hooks/use-saviynt.hook';
import type { BirthrightContext } from '../interfaces/birthright-context.interface';
import type { BirthrightData } from '../interfaces/birthright-data.interface';
import type { BirthrightDraft } from '../interfaces/birthright-draft.interface';
import type { BirthrightRule } from '../interfaces/birthright-rule.interface';
import type { SaviyntDomain } from '../interfaces/saviynt-domain.interface';
import { birthrightApprovalInput } from '../utils/birthright-approval-input.util';
import { birthrightApprovers } from '../utils/birthright-approvers.util';
import { birthrightEffect } from '../utils/birthright-effect.util';
import { birthrightMatches } from '../utils/birthright-matches.util';
import { birthrightRisk } from '../utils/birthright-risk.util';
import { latestApproval } from '../utils/latest-approval.util';
import { BirthrightEditor } from './BirthrightEditor';

/** Wireframe B-20 (SRS-SS-AUTHZ B.6.19, 5.14): default roles by designation, their effect, and their approval. */
export function BirthrightPage() {
  const { t } = useI18n();
  const data = useBirthrightData();
  const saviynt = useSaviynt();
  return (
    <Page title={t('birthright.title')} lead={t('birthright.lead')} source="Wireframe B-20">
      {data ? <BirthrightView data={data} saviyntDomains={saviynt?.domains ?? []} /> : <UiPageSkeleton label={t('loader.page')} />}
    </Page>
  );
}

function BirthrightView({ data, saviyntDomains }: { data: BirthrightData; saviyntDomains: SaviyntDomain[] }) {
  const { t, local, formatDate } = useI18n();
  const store = useAccessStore();
  const { sel } = store;
  const { person } = useSession();
  const { can } = usePermission();
  const scope = useAdminScope();
  const { notify } = useToast();
  const state = useBirthrightRules(data.rules, sel.today);
  const me = person?.id ?? '';

  const visible = state.rules.filter((r) => scope.inScope(r.domain));
  const [selectedId, setSelectedId] = useState<string | null>(() => visible.find((r) => r.status === BirthrightStatus.InApproval)?.id ?? visible[0]?.id ?? null);
  const [creating, setCreating] = useState(false);
  const [dialog, setDialog] = useState<'people' | 'policy' | null>(null);

  // AS-BRT-02: domain admins write rules of their own domain; platform admins the Platform roles.
  const manageDomains: Domain[] = !can(PageKey.AdminBirthright, ActionType.Create)
    ? []
    : scope.role === AdminRole.PlatformAdmin
      ? [Domain.Platform]
      : (scope.domains ?? Object.values(Domain).filter((d) => d !== Domain.Platform));
  const canManage = (domain: Domain): boolean => manageDomains.includes(domain);

  const ctx: BirthrightContext = useMemo(
    () => ({ people: store.data.people, units: data.units, staff: data.staff, rules: state.rules, conflicts: store.data.conflicts, sel }),
    [store.data, data, state.rules, sel],
  );

  const selected = visible.find((r) => r.id === selectedId) ?? null;
  const unitName = (id: string): string => { const u = data.units.find((x) => x.id === id); return u ? local(u.name) : id; };
  const roleName = (id: string): string => { const r = sel.findRole(id); return r ? local(r.name) : id; };
  const personName = (id: string): string => { const p = sel.findPerson(id); return p ? local(p.name) : t('birthright.otherAdmin'); };
  const unitText = (r: BirthrightRule): string => (r.includeBelow ? t('birthright.unitBelow', { unit: unitName(r.unitId) }) : unitName(r.unitId));

  const select = (id: string): void => { setSelectedId(id); setCreating(false); };

  const create = (draft: BirthrightDraft): void => {
    const id = state.create(draft, me);
    setCreating(false);
    setSelectedId(id);
    notify(t('birthright.created'), UiTone.Success);
  };

  const firstDomain = manageDomains[0] ?? Domain.AnimalHealth;
  const emptyDraft: BirthrightDraft = { domain: firstDomain, title: { en: '', ar: '' }, minGrade: null, unitId: '', includeBelow: true, grants: [] };

  return (
    <>
      <UiInlineAlert>{t('birthright.note')}</UiInlineAlert>
      {manageDomains.length > 0 && (
        <div className="u-cluster">
          <UiButton icon={IconName.Plus} onClick={() => { setCreating(true); setSelectedId(null); }}>{t('birthright.new')}</UiButton>
        </div>
      )}

      <UiSection title={t('birthright.rules')} icon={IconName.Users}>
        {visible.length === 0 ? (
          <UiEmptyState icon={IconName.Users} text={t('birthright.empty')} />
        ) : (
          <DataTable<BirthrightRule>
            caption={t('birthright.rules')}
            rows={visible}
            rowKey={(r) => r.id}
            exportName={can(PageKey.AdminBirthright, ActionType.Export) || manageDomains.length > 0 ? t('birthright.rules') : null}
            columns={[
              {
                id: 'designation', header: t('birthright.designation'), rowHeader: true, sortValue: (r) => local(r.title),
                cell: (r) => (
                  <UiButton variant={UiButtonVariant.Ghost} onClick={() => select(r.id)}>
                    {r.id === selectedId ? t('birthright.selectedMark', { name: local(r.title) }) : local(r.title)}
                  </UiButton>
                ),
              },
              { id: 'grade', header: t('birthright.minGrade'), sortValue: (r) => r.minGrade ?? 0, cell: (r) => (r.minGrade === null ? t('birthright.anyGrade') : t('birthright.grade', { grade: r.minGrade })) },
              { id: 'unit', header: t('birthright.unit'), cell: unitText },
              {
                id: 'roles', primary: true, header: t('birthright.rolesGranted'),
                cell: (r) => (r.retires ? t('birthright.retiresShort') : r.grants.map((g) => t('birthright.grantText', { role: roleName(g.roleId), scope: t(BIRTHRIGHT_SCOPE_LABEL[g.scope]) })).join(t('common.listSeparator'))),
              },
              { id: 'domain', header: t('birthright.domain'), cell: (r) => t(DOMAIN_LABEL[r.domain]) },
              { id: 'status', primary: true, header: t('birthright.statusHeader'), cell: (r) => <UiBadge tone={BIRTHRIGHT_STATUS_TONE[r.status]}>{t(BIRTHRIGHT_STATUS_LABEL[r.status])}</UiBadge> },
              { id: 'version', header: t('birthright.version'), sortValue: (r) => r.version, cell: (r) => t('birthright.versionValue', { version: r.version }) },
              { id: 'date', header: t('birthright.date'), dateValue: (r) => r.date, sortValue: (r) => r.date, cell: (r) => formatDate(r.date) },
            ]}
          />
        )}
      </UiSection>

      {creating && (
        <BirthrightEditor key="new" initial={emptyDraft} domains={manageDomains} units={data.units} onSave={create} />
      )}

      {selected && !creating && (
        <SelectedRule
          key={selected.id}
          rule={selected}
          ctx={ctx}
          me={me}
          canManage={canManage(selected.domain)}
          manageDomains={manageDomains}
          interim={saviyntDomains.some((d) => d.domain === selected.domain && d.mode === SaviyntDomainMode.Interim)}
          state={state}
          unitText={unitText}
          roleName={roleName}
          personName={personName}
          onSelect={select}
          onDialog={setDialog}
        />
      )}

      {selected && (
        <UiDialog
          open={dialog === 'people'}
          onClose={() => setDialog(null)}
          placement={UiDialogPlacement.End}
          title={t('birthright.peopleTitle')}
          subtitle={local(selected.title)}
        >
          <PeopleCovered rule={selected} ctx={ctx} />
        </UiDialog>
      )}
      {selected && selected.status === BirthrightStatus.Published && (
        <UiDialog
          open={dialog === 'policy'}
          onClose={() => setDialog(null)}
          placement={UiDialogPlacement.Center}
          title={t('birthright.policyTitle')}
          subtitle={t('birthright.policyLead')}
        >
          <UiCode
            label={t('birthright.policyTitle')}
            value={{
              policy: `UDP-BR-${selected.ruleKey.toUpperCase()}-V${selected.version}`,
              type: 'Birthright',
              domain: selected.domain,
              criteria: { designation: selected.title.en, minimumGrade: selected.minGrade, orgUnit: data.units.find((u) => u.id === selected.unitId)?.name.en ?? selected.unitId, includeChildUnits: selected.includeBelow },
              entitlements: selected.grants.map((g) => ({ role: g.roleId, version: sel.findRole(g.roleId)?.version ?? null, scope: g.scope })),
              events: ['joiner', 'mover'],
              markAssignmentsAs: 'Birthright',
              publishedOn: selected.date,
            }}
          />
        </UiDialog>
      )}
    </>
  );
}

function PeopleCovered({ rule, ctx }: { rule: BirthrightRule; ctx: BirthrightContext }) {
  const { t, local } = useI18n();
  const people = birthrightMatches(rule, ctx);
  if (people.length === 0) return <UiEmptyState icon={IconName.Users} text={t('birthright.peopleEmpty')} />;
  return (
    <UiRowList
      rows={people.map((p) => ({
        id: p.id,
        icon: IconName.User,
        title: local(p.name),
        to: routeTo(RoutePath.Person, { id: p.id }),
        meta: `${local(p.title)} · ${p.orgUnit ? local(p.orgUnit) : ''}`,
      }))}
    />
  );
}

function SelectedRule({ rule, ctx, me, canManage, manageDomains, interim, state, unitText, roleName, personName, onSelect, onDialog }: {
  rule: BirthrightRule;
  ctx: BirthrightContext;
  me: string;
  canManage: boolean;
  manageDomains: Domain[];
  interim: boolean;
  state: ReturnType<typeof useBirthrightRules>;
  unitText: (r: BirthrightRule) => string;
  roleName: (id: string) => string;
  personName: (id: string) => string;
  onSelect: (id: string) => void;
  onDialog: (d: 'people' | 'policy') => void;
}) {
  const { t, local } = useI18n();
  const { sel } = ctx;
  const { can } = usePermission();
  const { approvals } = useAccessStore();
  const { submitApproval } = useApprovalActions();
  const { notify } = useToast();

  const risk = birthrightRisk(rule.grants, sel);
  const needed = birthrightApprovers(rule, risk);
  const effects = birthrightEffect(rule, ctx);
  const covered = birthrightMatches(rule, ctx);
  const gains = effects.filter((e) => e.change === BirthrightChange.Gain);
  const loses = effects.filter((e) => e.change === BirthrightChange.Lose);
  const conflictCount = effects.filter((e) => e.conflicts.length > 0).length;
  const pending = ctx.rules.some((r) => r.ruleKey === rule.ruleKey && (r.status === BirthrightStatus.Draft || r.status === BirthrightStatus.InApproval));
  const isMaker = rule.createdBy === me;
  const isDraft = rule.status === BirthrightStatus.Draft;
  const inApproval = rule.status === BirthrightStatus.InApproval;
  const isPublished = rule.status === BirthrightStatus.Published;
  const preview = isDraft || inApproval;

  // Approval happens in the approvals inbox: a second admin of the domain, and InfoSec for a high-risk role. Never the maker.
  const item = latestApproval(approvals, ApprovalKind.BirthrightRule, rule.id);
  const sentBack = isDraft && item && item.status !== ApprovalStatus.Waiting && item.status !== ApprovalStatus.Approved ? item : undefined;
  const sentBackNote = sentBack ? [...sentBack.history].reverse().find((h) => h.note)?.note : null;
  const unitLabel = (id: string) => ctx.units.find((u) => u.id === id)?.name ?? { en: id, ar: id };
  const roleText = (id: string) => sel.findRole(id)?.name ?? { en: id, ar: id };
  const publishedOf = (r: BirthrightRule) => ctx.rules.find((x) => x.ruleKey === r.ruleKey && x.status === BirthrightStatus.Published);
  const send = (r: BirthrightRule): void => {
    const rRisk = birthrightRisk(r.grants, sel);
    submitApproval(birthrightApprovalInput(r, publishedOf(r), rRisk, birthrightEffect(r, ctx), unitLabel, roleText));
  };

  const save = (draft: BirthrightDraft): void => {
    state.save(rule.id, draft, me);
    notify(t('birthright.saved'), UiTone.Success);
  };
  const submit = (): void => {
    const ok = rule.grants.length > 0 && rule.grants.every((g) => sel.findRole(g.roleId)?.domain === rule.domain && !!sel.publishedRole(g.roleId)) && !!rule.title.en && !!rule.unitId;
    if (!ok) { notify(t('birthright.submitInvalid'), UiTone.Danger); return; }
    state.submit(rule.id);
    send(rule);
    notify(t(needed.includes(BirthrightApprover.InfoSec) ? 'birthright.submittedInfoSec' : 'birthright.submitted'), UiTone.Success);
  };
  const change = (): void => {
    const id = state.change(rule.id, me);
    if (id) { onSelect(id); notify(t('birthright.changed', { version: rule.version + 1 }), UiTone.Success); }
  };
  const retire = (): void => {
    const copy = state.retire(rule.id, me);
    if (copy) {
      send(copy);
      onSelect(copy.id);
      notify(t('birthright.retireSent', { version: rule.version + 1 }), UiTone.Success);
    }
  };

  const sample = covered[0];

  return (
    <UiSection title={t('birthright.selected', { name: local(rule.title), version: rule.version })} icon={IconName.Layers}>
      {interim && <UiInlineAlert tone={UiTone.Warning}>{t('birthright.interim')}</UiInlineAlert>}
      {isPublished && <UiInlineAlert>{t('birthright.readOnly')}</UiInlineAlert>}
      {rule.retires && <UiInlineAlert tone={UiTone.Warning}>{t('birthright.retiring')}</UiInlineAlert>}
      {inApproval && <UiInlineAlert tone={UiTone.Info} icon={IconName.Inbox}>{t(isMaker ? 'wiring.birthright.inInboxMaker' : 'wiring.birthright.inInbox')}</UiInlineAlert>}
      {sentBack && (
        <UiInlineAlert tone={UiTone.Warning} icon={IconName.Edit}>
          {t(sentBack.status === ApprovalStatus.Withdrawn ? 'wiring.sentBack.withdrawn' : sentBack.status === ApprovalStatus.Rejected ? 'wiring.sentBack.rejected' : 'wiring.sentBack.changes')}
          {sentBackNote ? ` «${local(sentBackNote)}»` : ''}
        </UiInlineAlert>
      )}

      <div className="u-cluster">
        {isDraft && canManage && <UiButton icon={IconName.Send} onClick={submit}>{t('birthright.submit')}</UiButton>}
        {inApproval && item && (
          <UiButton icon={IconName.Inbox} variant={UiButtonVariant.Secondary} to={routeTo(RoutePath.Approval, { id: item.id })}>{t('wiring.openApproval', { id: item.id })}</UiButton>
        )}
        {isPublished && canManage && !pending && can(PageKey.AdminBirthright, ActionType.Edit) && (
          <UiButton variant={UiButtonVariant.Secondary} icon={IconName.Edit} onClick={change}>{t('birthright.change')}</UiButton>
        )}
        {isPublished && canManage && !pending && can(PageKey.AdminBirthright, ActionType.Retire) && (
          <UiButton variant={UiButtonVariant.Secondary} icon={IconName.XCircle} onClick={retire}>{t('birthright.retire')}</UiButton>
        )}
        <UiButton variant={UiButtonVariant.Ghost} icon={IconName.Users} onClick={() => onDialog('people')}>{t('birthright.people', { count: covered.length })}</UiButton>
        {sample && can(PageKey.AdminSimulator) && (
          <UiButton variant={UiButtonVariant.Ghost} icon={IconName.Play} to={`${routeTo(RoutePath.Simulator)}?person=${encodeURIComponent(sample.id)}`}>
            {t('birthright.simulate', { name: local(sample.name) })}
          </UiButton>
        )}
        {isPublished && (
          <UiButton variant={UiButtonVariant.Ghost} icon={IconName.Link} onClick={() => onDialog('policy')}>{t('birthright.policy')}</UiButton>
        )}
      </div>

      <PageSplit>
        <div className="u-stack">
          {isDraft && canManage && !rule.retires ? (
            <BirthrightEditor
              initial={{ domain: rule.domain, title: rule.title, minGrade: rule.minGrade, unitId: rule.unitId, includeBelow: rule.includeBelow, grants: rule.grants }}
              domains={manageDomains.includes(rule.domain) ? [rule.domain] : []}
              units={ctx.units}
              onSave={save}
            />
          ) : (
            <UiSection card icon={IconName.List} title={t('birthright.editor')}>
              <UiKeyValue
                items={[
                  { id: 'designation', label: t('birthright.designation'), value: local(rule.title) },
                  { id: 'grade', label: t('birthright.minGrade'), value: rule.minGrade === null ? t('birthright.anyGrade') : t('birthright.grade', { grade: rule.minGrade }) },
                  { id: 'unit', label: t('birthright.unit'), value: unitText(rule) },
                  {
                    id: 'roles', label: t('birthright.rolesGranted'),
                    value: rule.retires ? t('birthright.retiresShort') : (
                      <ul className="u-stack">
                        {rule.grants.map((g) => (
                          <li key={g.roleId}><Link to={routeTo(RoutePath.Role, { id: g.roleId })}>{roleName(g.roleId)}</Link> · {t(BIRTHRIGHT_SCOPE_LABEL[g.scope])}</li>
                        ))}
                      </ul>
                    ),
                  },
                  { id: 'domain', label: t('birthright.domain'), value: t(DOMAIN_LABEL[rule.domain]) },
                  { id: 'status', label: t('birthright.statusHeader'), value: <UiBadge tone={BIRTHRIGHT_STATUS_TONE[rule.status]}>{t(BIRTHRIGHT_STATUS_LABEL[rule.status])}</UiBadge> },
                  { id: 'maker', label: t('birthright.maker'), value: personName(rule.createdBy) },
                ]}
              />
            </UiSection>
          )}

          <UiSection card icon={IconName.Shield} title={t('birthright.approvers')} lead={t('birthright.makerNote', { name: personName(rule.createdBy) })}>
            <UiRowList
              rows={needed.map((a) => {
                const given = rule.approvedBy.includes(a) || isPublished;
                return {
                  id: a,
                  icon: a === BirthrightApprover.InfoSec ? IconName.Shield : IconName.User,
                  title: t(BIRTHRIGHT_APPROVER_LABEL[a]),
                  end: <UiBadge tone={given ? UiTone.Success : UiTone.Warning}>{t(given ? 'birthright.approverGiven' : 'birthright.approverWaiting')}</UiBadge>,
                };
              })}
            />
          </UiSection>
        </div>

        <UiSection card live icon={IconName.Chart} title={t(preview ? 'birthright.effect' : 'birthright.covered')} lead={t(preview ? 'birthright.effectLead' : 'birthright.coveredLead')}>
          <UiStatGrid
            label={t('birthright.effect')}
            items={preview ? [
              { id: 'gain', value: gains.length, label: t('birthright.gains') },
              { id: 'lose', value: loses.length, label: t('birthright.loses') },
              { id: 'conflicts', value: conflictCount, label: t('birthright.conflicts') },
              { id: 'risk', value: t(SENSITIVITY_LABEL[risk]), label: t('birthright.risk') },
            ] : [
              { id: 'covered', value: covered.length, label: t('birthright.coveredCount') },
              { id: 'risk', value: t(SENSITIVITY_LABEL[risk]), label: t('birthright.risk') },
            ]}
          />
          {risk === Sensitivity.High && !rule.retires && <UiBadge tone={SENSITIVITY_TONE[risk]}>{t('birthright.highRisk')}</UiBadge>}
          {preview ? (
            effects.length === 0 ? (
              <UiEmptyState icon={IconName.Check} text={t('birthright.noEffect')} />
            ) : (
              <UiRowList
                rows={effects.map((e) => {
                  const p = sel.findPerson(e.personId);
                  return {
                    id: e.id,
                    icon: IconName.User,
                    title: p ? local(p.name) : e.personId,
                    to: routeTo(RoutePath.Person, { id: e.personId }),
                    meta: (
                      <>
                        {roleName(e.roleId)}
                        {e.conflicts.map((c) => <span key={c.en}> · {t('birthright.conflictWith', { rule: local(c) })}</span>)}
                      </>
                    ),
                    end: (
                      <>
                        <UiBadge tone={BIRTHRIGHT_CHANGE_TONE[e.change]}>{t(BIRTHRIGHT_CHANGE_LABEL[e.change])}</UiBadge>
                        {e.conflicts.length > 0 && <UiBadge tone={UiTone.Danger}>{t('birthright.conflict')}</UiBadge>}
                      </>
                    ),
                  };
                })}
              />
            )
          ) : covered.length === 0 ? (
            <UiEmptyState icon={IconName.Users} text={t('birthright.peopleEmpty')} />
          ) : (
            <UiRowList
              rows={covered.map((p) => ({ id: p.id, icon: IconName.User, title: local(p.name), to: routeTo(RoutePath.Person, { id: p.id }), meta: p.orgUnit ? local(p.orgUnit) : '' }))}
            />
          )}
        </UiSection>
      </PageSplit>
    </UiSection>
  );
}
