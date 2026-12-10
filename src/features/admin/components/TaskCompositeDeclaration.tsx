import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiKeyValue, UiSection } from '../../../shared/ui';
import { COMPOSITE_DECLARATIONS } from '../constants/composite-declarations.constants';

/**
 * AS-CMP-01 / AS-CMP-02: for an operation that needs permissions from other domains, how it reads their data, what
 * happens when part is denied, and that those permissions cannot be removed from their domain while it depends on them.
 */
export function TaskCompositeDeclaration({ taskId, domain, requires }: { taskId: string; domain: string; requires: string[] }) {
  const { t } = useI18n();
  const declared = COMPOSITE_DECLARATIONS[taskId];
  const foreign = requires.filter((k) => !k.startsWith(`${domain}:`));
  if (!declared || foreign.length === 0) return null;
  return (
    <UiSection card icon={IconName.Layers} title={t('composite.title')} lead={t('composite.lead')}>
      <UiKeyValue
        items={[
          { id: 'mode', label: t('composite.readMode'), value: t(declared.readMode === 'delegated' ? 'composite.mode.delegated' : 'composite.mode.aggregated') },
          { id: 'deny', label: t('composite.partial'), value: t(declared.onPartialDenial === 'refuse' ? 'composite.partial.refuse' : 'composite.partial.omit') },
          { id: 'deps', label: t('composite.depends'), value: foreign.join(t('common.listSeparator')) },
          { id: 'guard', label: t('composite.guard'), value: t('composite.guardText') },
        ]}
      />
    </UiSection>
  );
}
