import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import {
  IconName, UiBadge, UiButton, UiButtonSize, UiButtonVariant, UiDatePicker, UiEmptyState, UiIconButton, UiInlineAlert, UiInput, UiSegmented, UiTag, UiTone,
  type UiDatePickerLabels,
} from '../../../shared/ui';
import { POLICY_ATTRIBUTES } from '../constants/policy-attributes.constants';
import { POLICY_LABELS } from '../constants/policy-labels.constants';
import { PolicyAttributeKind } from '../enums/policy-attribute-kind.enum';
import { PolicyOutcome } from '../enums/policy-outcome.enum';
import type { PolicyTestCase } from '../interfaces/policy-test-case.interface';
import type { PolicyTestCasesEditorProps } from '../interfaces/policy-test-cases-editor-props.interface';
import { policyNewId } from '../utils/policy-new-id.util';
import '../styles/policy-editor.scss';

/** The policy's examples: inputs and the expected decision; Run tests decides each in the browser and shows pass or fail. */
export function PolicyTestCasesEditor({ tests, attributes, results, onChange, onRun }: PolicyTestCasesEditorProps) {
  const { t, local, lang } = useI18n();
  const kind = (key: string): PolicyAttributeKind => POLICY_ATTRIBUTES.find((a) => a.key === key)?.kind ?? PolicyAttributeKind.Text;
  const outcomeOptions = Object.values(PolicyOutcome).map((o) => ({ value: o, label: t(POLICY_LABELS.outcome[o]) }));
  const dateLabels: UiDatePickerLabels = {
    placeholder: t('date.placeholder'), calendar: t('date.calendar'), previous: t('date.previous'), next: t('date.next'),
    chooseMonth: t('date.chooseMonth'), chooseYear: t('date.chooseYear'), today: t('date.today'), clear: t('date.clear'),
  };

  const setTest = (i: number, patch: Partial<PolicyTestCase>): void => onChange?.(tests.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const add = (expected: PolicyOutcome): void =>
    onChange?.([...tests, { id: policyNewId('t'), label: { en: '', ar: '' }, inputs: {}, expected }]);

  const ran = results !== null && tests.every((x) => results[x.id]);
  const passed = ran ? tests.filter((x) => results[x.id]?.pass).length : 0;

  return (
    <div className="u-stack">
      {!tests.length && <UiEmptyState icon={IconName.Flask} text={t('policy.test.none')} />}
      <ol className="policy-tests">
        {tests.map((test, i) => {
          const result = results?.[test.id];
          const name = local(test.label) || t('policy.test.untitled', { n: i + 1 });
          return (
            <li key={test.id} className="policy-test">
              <div className="policy-test__head">
                <h4 className="policy-test__title">{name}</h4>
                {result && (
                  <UiBadge tone={result.pass ? UiTone.Success : UiTone.Danger}>
                    {result.pass
                      ? t('policy.test.pass')
                      : t('policy.test.fail', { expected: t(POLICY_LABELS.outcome[test.expected]), actual: t(POLICY_LABELS.outcome[result.actual]) })}
                  </UiBadge>
                )}
                {onChange && <UiIconButton icon={IconName.Close} label={t('policy.test.remove', { name })} onClick={() => onChange(tests.filter((_, j) => j !== i))} />}
              </div>
              {onChange ? (
                <div className="policy-test__fields">
                  <UiInput label={t('policy.test.description')} placeholder={t('ph.testDescription')} value={local(test.label)} onChange={(v) => setTest(i, { label: { en: v, ar: v } })} />
                  <UiSegmented label={t('policy.test.expected')} options={outcomeOptions} value={test.expected} onChange={(expected) => setTest(i, { expected })} />
                  {attributes.map((key) =>
                    kind(key) === PolicyAttributeKind.Date ? (
                      <UiDatePicker key={key} label={key} labels={dateLabels} locale={lang} value={test.inputs[key] ?? ''} onChange={(v) => setTest(i, { inputs: { ...test.inputs, [key]: v } })} />
                    ) : (
                      <UiInput
                        key={key}
                        label={key}
                        placeholder={t('ph.attributeValue')}
                        dir="ltr"
                        hint={kind(key) === PolicyAttributeKind.List ? t('policy.cond.listHint') : undefined}
                        value={test.inputs[key] ?? ''}
                        onChange={(v) => setTest(i, { inputs: { ...test.inputs, [key]: v } })}
                      />
                    ),
                  )}
                </div>
              ) : (
                <dl className="policy-test__inputs">
                  <div>
                    <dt>{t('policy.test.expected')}</dt>
                    <dd>{t(POLICY_LABELS.outcome[test.expected])}</dd>
                  </div>
                  {attributes.map((key) => (
                    <div key={key}>
                      <dt><UiTag>{key}</UiTag></dt>
                      <dd dir="ltr">{test.inputs[key] || '—'}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </li>
          );
        })}
      </ol>
      <div className="u-cluster">
        {onChange && (
          <>
            <UiButton variant={UiButtonVariant.Secondary} size={UiButtonSize.Sm} icon={IconName.Plus} onClick={() => add(PolicyOutcome.Allow)}>{t('policy.test.addAllow')}</UiButton>
            <UiButton variant={UiButtonVariant.Secondary} size={UiButtonSize.Sm} icon={IconName.Plus} onClick={() => add(PolicyOutcome.Deny)}>{t('policy.test.addDeny')}</UiButton>
          </>
        )}
        {tests.length > 0 && <UiButton size={UiButtonSize.Sm} icon={IconName.Play} onClick={onRun}>{t('policy.test.run')}</UiButton>}
      </div>
      <div aria-live="polite">
        {ran && tests.length > 0 && (
          <UiInlineAlert tone={passed === tests.length ? UiTone.Success : UiTone.Danger}>{t('policy.test.summary', { passed, total: tests.length })}</UiInlineAlert>
        )}
      </div>
    </div>
  );
}
