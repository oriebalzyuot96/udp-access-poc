import { useState } from 'react';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiButton, UiButtonVariant, UiDropdown, UiInlineAlert, UiInput, UiSection, UiTone } from '../../../shared/ui';

/**
 * AS-CMP-02: the two checks registration makes. A declaration that needs a permission that does not exist is rejected;
 * a domain change that removes a permission other operations depend on is blocked until they stop depending on it.
 */
export function ServiceRegistrationChecks() {
  const { t, local } = useI18n();
  const { data } = useAccessStore();
  const [key, setKey] = useState('');
  const [checked, setChecked] = useState<string | null>(null);
  const [removing, setRemoving] = useState('');
  const known = new Set(data.permissions.map((p) => p.key));
  const domainOf = (k: string): string => k.split(':')[0] ?? '';
  const dependents = removing ? data.tasks.filter((task) => task.requires.includes(removing) && domainOf(removing) !== task.id.split('.')[0]) : [];

  return (
    <UiSection card icon={IconName.Shield} title={t('regcheck.title')} lead={t('regcheck.lead')}>
      <div className="u-stack">
        <UiInput label={t('regcheck.key')} placeholder="ah:farm:read" dir="ltr" value={key} onChange={(v) => { setKey(v); setChecked(null); }} />
        <div className="u-cluster"><UiButton variant={UiButtonVariant.Secondary} icon={IconName.Check} onClick={() => setChecked(key.trim())}>{t('regcheck.check')}</UiButton></div>
        {checked !== null && checked !== '' && (known.has(checked)
          ? <UiInlineAlert tone={UiTone.Success}>{t('regcheck.exists', { key: checked })}</UiInlineAlert>
          : <UiInlineAlert tone={UiTone.Danger}>{t('regcheck.unknown', { key: checked })}</UiInlineAlert>)}
        <UiDropdown label={t('regcheck.remove')} value={removing} onChange={setRemoving} emptyLabel={t('regcheck.removePick')} options={data.permissions.map((p) => ({ value: p.key, label: `${p.key} · ${local(p.name)}` }))} />
        {removing && (dependents.length
          ? <UiInlineAlert tone={UiTone.Danger}>{t('regcheck.blocked', { key: removing, operations: dependents.map((d) => local(d.name)).join(t('common.listSeparator')) })}</UiInlineAlert>
          : <UiInlineAlert tone={UiTone.Success}>{t('regcheck.free', { key: removing })}</UiInlineAlert>)}
      </div>
    </UiSection>
  );
}
