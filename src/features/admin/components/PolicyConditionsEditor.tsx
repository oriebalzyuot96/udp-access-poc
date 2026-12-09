import { Fragment } from 'react';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiButton, UiButtonSize, UiButtonVariant, UiDropdown, UiEmptyState, UiIconButton, UiInput, UiTag, type UiSelectOption } from '../../../shared/ui';
import { POLICY_ATTRIBUTES } from '../constants/policy-attributes.constants';
import { POLICY_LABELS } from '../constants/policy-labels.constants';
import { PolicyOperator } from '../enums/policy-operator.enum';
import type { PolicyCondition } from '../interfaces/policy-condition.interface';
import type { PolicyConditionsEditorProps } from '../interfaces/policy-conditions-editor-props.interface';
import { policyNewId } from '../utils/policy-new-id.util';
import '../styles/policy-editor.scss';

/** Condition rows joined by AND inside a group; groups joined by OR (B.4). Only registered attributes and listed operators. */
export function PolicyConditionsEditor({ groups, onChange, listOnly }: PolicyConditionsEditorProps) {
  const { t } = useI18n();
  const attributes = POLICY_ATTRIBUTES.filter((a) => !listOnly || a.filterable);
  const attributeOptions: UiSelectOption[] = attributes.map((a) => ({ value: a.key, label: a.key, hint: t(a.description) }));
  const operatorOptions: UiSelectOption[] = Object.values(PolicyOperator).map((op) => ({ value: op, label: t(POLICY_LABELS.operator[op]) }));
  const compareOptions: UiSelectOption[] = [{ value: '', label: t('policy.cond.aValue') }, ...attributeOptions];

  const newRow = (): PolicyCondition => ({ id: policyNewId('c'), attribute: attributes[0]?.key ?? '', operator: PolicyOperator.Equals, value: '', valueAttribute: null });
  const setRow = (gi: number, ri: number, patch: Partial<PolicyCondition>): void =>
    onChange?.(groups.map((g, i) => (i !== gi ? g : { ...g, conditions: g.conditions.map((c, j) => (j === ri ? { ...c, ...patch } : c)) })));
  const removeRow = (gi: number, ri: number): void =>
    onChange?.(groups.map((g, i) => (i !== gi ? g : { ...g, conditions: g.conditions.filter((_, j) => j !== ri) })).filter((g) => g.conditions.length > 0));
  const addRow = (gi: number): void => onChange?.(groups.map((g, i) => (i === gi ? { ...g, conditions: [...g.conditions, newRow()] } : g)));
  const addGroup = (): void => onChange?.([...groups, { id: policyNewId('g'), conditions: [newRow()] }]);

  if (!groups.length && !onChange) return <UiEmptyState icon={IconName.Sliders} text={t('policy.cond.none')} />;

  let rowNumber = 0;
  return (
    <div className="policy-conditions">
      {groups.map((g, gi) => (
        <Fragment key={g.id}>
          {gi > 0 && (
            <p className="policy-conditions__or" aria-hidden="true">
              {t('policy.cond.or')}
            </p>
          )}
          <fieldset className="policy-group">
            <legend className="policy-group__legend">{t('policy.cond.group', { n: gi + 1 })}</legend>
            <ol className="policy-group__rows">
              {g.conditions.map((c, ri) => {
                rowNumber += 1;
                const n = rowNumber;
                const needsValue = c.operator !== PolicyOperator.Exists;
                return (
                  <li key={c.id} className="policy-row">
                    {ri > 0 && <span className="policy-row__and">{t('policy.cond.and')}</span>}
                    {onChange ? (
                      <div className="policy-row__fields" role="group" aria-label={t('policy.cond.row', { n })}>
                        <UiDropdown label={t('policy.cond.attribute')} options={attributeOptions} value={c.attribute} onChange={(attribute) => setRow(gi, ri, { attribute })} />
                        <UiDropdown label={t('policy.cond.operator')} options={operatorOptions} value={c.operator} onChange={(op) => setRow(gi, ri, { operator: op as PolicyOperator })} />
                        {needsValue && (
                          <UiDropdown
                            label={t('policy.cond.compareWith')}
                            options={c.operator === PolicyOperator.WithinDays ? compareOptions.slice(0, 1) : compareOptions}
                            value={c.valueAttribute ?? ''}
                            onChange={(v) => setRow(gi, ri, { valueAttribute: v || null })}
                          />
                        )}
                        {needsValue && !c.valueAttribute && (
                          <UiInput
                            label={c.operator === PolicyOperator.WithinDays ? t('policy.cond.days') : t('policy.cond.value')} placeholder={t('ph.policyValue')}
                            hint={c.operator === PolicyOperator.IsIn || c.operator === PolicyOperator.IsNotIn ? t('policy.cond.listHint') : undefined}
                            dir="ltr"
                            inputMode={c.operator === PolicyOperator.WithinDays ? 'numeric' : undefined}
                            value={c.value}
                            onChange={(value) => setRow(gi, ri, { value })}
                          />
                        )}
                        <UiIconButton className="policy-row__remove" icon={IconName.Close} label={t('policy.cond.remove', { n })} onClick={() => removeRow(gi, ri)} />
                      </div>
                    ) : (
                      <p className="policy-row__text">
                        <UiTag>{c.attribute}</UiTag> <span>{t(POLICY_LABELS.operator[c.operator])}</span>{' '}
                        {needsValue && (c.valueAttribute ? <UiTag>{c.valueAttribute}</UiTag> : <UiTag>{c.value || '—'}</UiTag>)}
                        {c.operator === PolicyOperator.WithinDays && !c.valueAttribute && <span> {t('policy.cond.daysUnit')}</span>}
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
            {onChange && (
              <UiButton variant={UiButtonVariant.Ghost} size={UiButtonSize.Sm} icon={IconName.Plus} onClick={() => addRow(gi)}>
                {t('policy.cond.addAnd')}
              </UiButton>
            )}
          </fieldset>
        </Fragment>
      ))}
      {onChange && (
        <UiButton variant={UiButtonVariant.Secondary} size={UiButtonSize.Sm} icon={IconName.Plus} onClick={addGroup}>
          {groups.length ? t('policy.cond.addOr') : t('policy.cond.addFirst')}
        </UiButton>
      )}
    </div>
  );
}
