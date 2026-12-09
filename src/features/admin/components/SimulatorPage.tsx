import { assuranceKey } from '../../../core/data/utils/assurance-label.util';
import { useMemo, useState } from 'react';
import { useDecide } from '../../../core/authz/hooks/access.hooks';
import { DecideMode } from '../../../core/authz/enums/decide-mode.enum';
import { REASON_MESSAGE, RESULT_LABEL, RESULT_TONE, STEP_LABEL } from '../../../core/authz/constants/labels.constants';
import { Portal } from '../../../core/data/enums/portal.enum';
import { StepResult } from '../../../core/data/enums/step-result.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { Page, PageSplit } from '../../layout/components/Page';
import { cx, IconName, UiBadge, UiIcon, UiInlineAlert, UiSection, UiSegmented, UiSelect, UiTag, UiToggle, UiTone } from '../../../shared/ui';
import '../styles/simulator.scss';
import { Verdict } from '../enums/verdict.enum';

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

/** Wireframe B-15: run the decision order on a person, an action and a record, and see every step. */
export function SimulatorPage() {
  const { t, local } = useI18n();
  const { data, sel, settings } = useAccessStore();
  const decideFor = useDecide();
  const [personId, setPersonId] = useState(data.people[2]?.id ?? data.people[0]?.id ?? '');
  const [permissionKey, setPermissionKey] = useState(data.permissions[6]?.key ?? data.permissions[0]?.key ?? '');
  const [recordId, setRecordId] = useState(data.records[3]?.id ?? data.records[0]?.id ?? '');
  const [portal, setPortal] = useState<Portal>(Portal.Admin);
  const [actingFor, setActingFor] = useState<string>(SELF);
  const [stale, setStale] = useState(false);

  const person = sel.findPerson(personId);
  const resourceOf = (key: string): string => key.split(':').slice(0, 2).join(':');
  const records = data.records.filter((r) => r.resource === resourceOf(permissionKey));
  const record = records.find((r) => r.id === recordId) ?? records[0];

  const result = useMemo(
    () =>
      person && record
        ? decideFor({ person, permissionKey, record, portal, actingFor: actingFor === SELF ? null : actingFor, staleInputs: stale, mode: DecideMode.Explain })
        : null,
    [decideFor, person, permissionKey, record, portal, actingFor, stale],
  );

  const verdict = !result ? null : result.unavailable ? Verdict.Unavailable : result.allowed ? Verdict.Allow : Verdict.Deny;
  const firstFailure = result?.steps.find((s) => s.result === StepResult.Fail || s.result === StepResult.Refuse);

  return (
    <Page title={t('simulator.title')} lead={t('simulator.lead')} source="Wireframe B-15 · SRS-SS-AUTHZ 5.4">
      <PageSplit>
        <UiSection title={t('simulator.request')} icon={IconName.Flask} card>
          <UiSelect
            label={t('simulator.person')}
            value={personId}
            onChange={(v) => { setPersonId(v); setActingFor(SELF); }}
            options={data.people.map((p) => ({ value: p.id, label: local(p.name), hint: t(assuranceKey(p.assurance)) }))}
          />
          <UiSelect
            label={t('simulator.permission')}
            value={permissionKey}
            onChange={(v) => { setPermissionKey(v); setRecordId(''); }}
            options={data.permissions.map((p) => ({ value: p.key, label: local(p.name), hint: p.key }))}
          />
          {records.length > 0 && (
            <UiSelect
              label={t('simulator.record')}
              value={record?.id ?? ''}
              onChange={setRecordId}
              options={records.map((r) => ({ value: r.id, label: local(r.title), hint: r.id }))}
            />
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
            <UiSelect
              label={t('simulator.actingFor')}
              value={actingFor}
              onChange={setActingFor}
              options={[{ value: SELF, label: t('portal.self') }, ...data.establishments.map((e) => ({ value: e.id, label: local(e.name), hint: e.licence }))]}
            />
          )}
          <UiToggle label={t('simulator.stale')} hint={t('simulator.stale.hint', { minutes: settings.decision.stalenessMinutes })} checked={stale} onChange={setStale} />
        </UiSection>

        <div className="u-stack">
          {!result || !verdict ? (
            <UiInlineAlert tone={UiTone.Warning}>{t('simulator.noRecord')}</UiInlineAlert>
          ) : (
            <>
              <div className={cx('verdict', `verdict--${verdict}`)} role="status" aria-live="polite">
                <UiIcon name={VERDICT_ICON[verdict]} />
                <div className="verdict__text">
                  <p className="verdict__title">{t(VERDICT_LABEL[verdict])}</p>
                  {firstFailure?.reason && <p>{t(REASON_MESSAGE[firstFailure.reason])}</p>}
                  {result.allowed && result.masked.length > 0 && (
                    <p>{t('simulator.masked', { fields: result.masked.map((f) => local(f.label)).join(t('common.listSeparator')) })}</p>
                  )}
                </div>
              </div>
              {result.nearestRole && <UiInlineAlert>{t('simulator.nearestRole', { role: local(sel.findRole(result.nearestRole)?.name ?? { en: result.nearestRole, ar: result.nearestRole }) })}</UiInlineAlert>}

              <UiSection title={t('simulator.trace')} icon={IconName.List} lead={t('simulator.traceLead')} card>
                <ol className="trace">
                  {result.steps.map((s) => (
                    <li key={s.step} className={cx('trace__step', `trace__step--${s.result}`)}>
                      <span className="trace__num" aria-hidden="true">{s.step}</span>
                      <div className="u-stack">
                        <div className="trace__head">
                          <span className="trace__name">{t('simulator.step', { n: s.step, name: t(STEP_LABEL[s.step]) })}</span>
                          <UiBadge tone={RESULT_TONE[s.result]}>{t(RESULT_LABEL[s.result])}</UiBadge>
                          {s.reason && <UiTag>{s.reason}</UiTag>}
                        </div>
                        {s.evidence.length > 0 && <p className="trace__detail">{t('simulator.evidence')} {s.evidence.map((e) => <UiTag key={e}>{e}</UiTag>)}</p>}
                      </div>
                    </li>
                  ))}
                </ol>
              </UiSection>
            </>
          )}
        </div>
      </PageSplit>
    </Page>
  );
}
