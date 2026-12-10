import { useState } from 'react';
import { Exposure } from '../../../core/data/enums/exposure.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiButton, UiButtonVariant, UiDropdown, UiInlineAlert, UiSection, UiTone } from '../../../shared/ui';

/**
 * IAM AS-AC-10 / AS-CHN-02: the screen above refuses an internal action in the public portal’s group, and so does the
 * release build. A service team that adds one in its manifest gets a failed build, never a deployed change.
 */
export function PortalGroupBuildCheck() {
  const { t, local } = useI18n();
  const { data } = useAccessStore();
  const [key, setKey] = useState('');
  const [log, setLog] = useState<string[] | null>(null);
  const run = (): void => {
    const p = data.permissions.find((x) => x.key === key);
    if (!p) return;
    const internal = !p.exposure.includes(Exposure.External);
    setLog([
      `$ portal-groups build --portal public --add ${p.key}`,
      t('buildCheck.step.read'),
      internal ? `✗ ${t('buildCheck.step.fail', { key: p.key })}` : `✓ ${t('buildCheck.step.ok', { key: p.key })}`,
      internal ? t('buildCheck.result.fail') : t('buildCheck.result.ok'),
    ]);
  };
  const failed = log?.[2]?.startsWith('✗') ?? false;

  return (
    <UiSection card icon={IconName.Shield} title={t('buildCheck.title')} lead={t('buildCheck.lead')}>
      <div className="u-stack">
        <UiDropdown label={t('buildCheck.action')} value={key} onChange={(v) => { setKey(v); setLog(null); }} emptyLabel={t('buildCheck.pick')} options={data.permissions.map((p) => ({ value: p.key, label: `${p.key} · ${local(p.name)}`, hint: t(p.exposure.includes(Exposure.External) ? 'portalGroups.external' : 'portalGroups.internal') }))} />
        <div className="u-cluster"><UiButton variant={UiButtonVariant.Secondary} icon={IconName.Play} onClick={run}>{t('buildCheck.run')}</UiButton></div>
        {log && <pre dir="ltr" className="build-log">{log.join('\n')}</pre>}
        {log && <UiInlineAlert tone={failed ? UiTone.Danger : UiTone.Success}>{failed ? t('buildCheck.result.fail') : t('buildCheck.result.ok')}</UiInlineAlert>}
      </div>
    </UiSection>
  );
}
