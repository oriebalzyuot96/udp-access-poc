import { useSearchParams } from 'react-router';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { Page } from '../../layout/components/Page';
import { IconName, UiTabs } from '../../../shared/ui';
import '../styles/simulator.scss';
import { SimulatorMode } from '../enums/simulator-mode.enum';
import { SimulatorActionMode } from './SimulatorActionMode';
import { SimulatorTaskMode } from './SimulatorTaskMode';
import { SimulatorStaleness } from './SimulatorStaleness';

/**
 * Wireframes B-15 and B-16: explain why a person can or cannot do an action on a record, or a whole business task.
 * It changes nothing and every use is logged. ?person=, ?actingFor= and ?role= preselect (People and Delegations link here):
 * ?role= becomes the what-if role when it is a draft or in approval, otherwise a permission of that role is explained;
 * ?mode=task opens task mode.
 */
export function SimulatorPage() {
  const { t } = useI18n();
  const [query, setQuery] = useSearchParams();
  const mode = query.get('mode') === SimulatorMode.Task ? SimulatorMode.Task : SimulatorMode.Action;
  const personId = query.get('person');
  const actingFor = query.get('actingFor');
  const roleId = query.get('role');

  const setMode = (next: SimulatorMode): void => {
    const params = new URLSearchParams(query);
    if (next === SimulatorMode.Task) params.set('mode', next);
    else params.delete('mode');
    setQuery(params, { replace: true });
  };

  return (
    <Page
      title={t('simulator.title')}
      lead={t('simulator.lead')}
      source={mode === SimulatorMode.Task ? 'Wireframe B-16 · SRS-SS-AUTHZ AS-TSK-09' : 'Wireframe B-15 · SRS-SS-AUTHZ 5.4'}
    >
      <UiTabs
        label={t('simulator.modes')}
        value={mode}
        onChange={setMode}
        tabs={[
          { value: SimulatorMode.Action, label: t('simulator.mode.action'), icon: IconName.Flask },
          { value: SimulatorMode.Task, label: t('simulator.mode.task'), icon: IconName.Clipboard },
        ]}
      >
        {mode === SimulatorMode.Task ? (
          <SimulatorTaskMode key={`task-${personId ?? ''}`} initialPersonId={personId} initialActingFor={actingFor} />
        ) : (
          <SimulatorActionMode key={`action-${personId ?? ''}-${roleId ?? ''}`} initialPersonId={personId} initialActingFor={actingFor} initialRoleId={roleId} />
        )}
      </UiTabs>
      <SimulatorStaleness />
    </Page>
  );
}
