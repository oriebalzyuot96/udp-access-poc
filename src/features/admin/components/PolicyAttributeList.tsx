import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { UiBadge, UiTag, UiTone } from '../../../shared/ui';
import { POLICY_ATTRIBUTES } from '../constants/policy-attributes.constants';
import { POLICY_LABELS } from '../constants/policy-labels.constants';
import type { PolicyAttributeListProps } from '../interfaces/policy-attribute-list-props.interface';
import '../styles/policy-editor.scss';

/** The registered attributes a condition can use, with where each comes from and whether lists can filter on it. */
export function PolicyAttributeList({ listOnly }: PolicyAttributeListProps) {
  const { t } = useI18n();
  return (
    <div className="policy-attributes">
      <table className="policy-attributes__table">
        <caption className="u-visually-hidden">{t('policy.attrs.title')}</caption>
        <thead>
          <tr>
            <th scope="col">{t('policy.attrs.key')}</th>
            <th scope="col">{t('policy.attrs.meaning')}</th>
            <th scope="col">{t('policy.attrs.source')}</th>
            <th scope="col">{t('policy.attrs.lists')}</th>
          </tr>
        </thead>
        <tbody>
          {POLICY_ATTRIBUTES.map((a) => (
            <tr key={a.key}>
              <th scope="row"><UiTag>{a.key}</UiTag></th>
              <td>{t(a.description)}</td>
              <td>{t(POLICY_LABELS.source[a.source])}</td>
              <td>
                {a.filterable ? (
                  <UiBadge tone={UiTone.Success}>{t('policy.attrs.filterable')}</UiBadge>
                ) : (
                  <UiBadge tone={listOnly ? UiTone.Danger : UiTone.Neutral}>{t('policy.attrs.singleOnly')}</UiBadge>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
