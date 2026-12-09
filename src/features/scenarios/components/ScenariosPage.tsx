import { AidKind } from '../../layout/enums/aid-kind.enum';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { IconName, UiBadge, UiButton, UiLoader, UiLoaderError, UiLoaderMode, UiRowList, UiSection, UiTag } from '../../../shared/ui';
import { Page } from '../../layout/components/Page';
import { GROUP_LABEL, GROUP_ORDER } from '../constants/scenario.constants';
import { useScenarios } from '../hooks/use-scenarios.hook';
import '../styles/scenarios.scss';

/** Every flow of SRS-SS-IAMAUTH as a playable simulation, grouped as the SRS groups them. */
export function ScenariosPage() {
  const { t, local } = useI18n();
  const { scenarios, loading, error, reload } = useScenarios();

  const variants = scenarios.reduce((n, s) => n + s.variants.length, 0);

  return (
    <Page aid={AidKind.Reviewer} title={t('scenarios.title')} lead={t('scenarios.lead', { flows: scenarios.length, variants })} source="SRS-SS-IAMAUTH 4 · 5 · 10">
      {loading ? (
        <UiLoader mode={UiLoaderMode.Inline} label={t('loader.page')} />
      ) : error ? (
        <UiLoaderError title={t('loader.errorTitle')} text={t('loader.errorText')} action={<UiButton onClick={reload}>{t('loader.retry')}</UiButton>} />
      ) : (
        GROUP_ORDER.map((group) => {
          const items = scenarios.filter((s) => s.group === group);
          if (!items.length) return null;
          return (
            <UiSection key={group} title={t(GROUP_LABEL[group])} icon={IconName.Play}>
              <UiRowList
                label={t(GROUP_LABEL[group])}
                rows={items.map((s) => ({
                  id: s.id,
                  icon: s.icon,
                  title: local(s.title),
                  to: routeTo(RoutePath.Scenario, { id: s.id }),
                  meta: local(s.summary),
                  end: (
                    <>
                      <UiBadge>{t('scenarios.variantCount', { count: s.variants.length })}</UiBadge>
                      <UiTag>{s.srs}</UiTag>
                    </>
                  ),
                }))}
              />
            </UiSection>
          );
        })
      )}
    </Page>
  );
}
