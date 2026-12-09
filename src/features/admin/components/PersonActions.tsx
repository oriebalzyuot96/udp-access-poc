import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { IconName, UiButton, UiButtonVariant, UiTone, useToast } from '../../../shared/ui';
import { PeopleAccessStatus } from '../enums/people-access-status.enum';
import type { PersonViewProps } from '../interfaces/person-view-props.interface';
import { personExportCsv } from '../utils/person-export-csv.util';
import { PersonSuspendAction } from './PersonSuspendAction';

/** B-04 and B-05 actions. Saviynt is simulated; an action the admin may not take is not shown. */
export function PersonActions({ row, canPropose, onExport }: Pick<PersonViewProps, 'row' | 'canPropose'> & { onExport: () => string[][] }) {
  const { t, local } = useI18n();
  const { can } = usePermission();
  const { notify } = useToast();
  const { person } = row;
  const noAccess = row.status === PeopleAccessStatus.NoAccess;
  const name = local(person.name);
  return (
    <div className="u-cluster">
      <UiButton icon={IconName.Link} onClick={() => notify(t(noAccess ? 'person.saviyntRequested' : 'person.saviyntOpened', { name }), UiTone.Info)}>
        {t(noAccess ? 'person.requestInSaviynt' : 'person.openInSaviynt')}
      </UiButton>
      {can(PageKey.AdminSimulator) && (
        <UiButton to={`${RoutePath.Simulator}?person=${encodeURIComponent(person.id)}`} icon={IconName.Flask} variant={UiButtonVariant.Secondary}>
          {t(noAccess ? 'person.simulateRole' : 'person.explain')}
        </UiButton>
      )}
      {canPropose && (
        <UiButton to={routeTo(RoutePath.Interim, { id: person.id })} icon={IconName.UserPlus} variant={UiButtonVariant.Secondary}>
          {t('person.proposeInterim')}
        </UiButton>
      )}
      <PersonSuspendAction person={person} />
      {can(PageKey.AdminPeople, ActionType.Export) && (
        <UiButton
          icon={IconName.Download}
          variant={UiButtonVariant.Secondary}
          onClick={() => {
            personExportCsv(`${person.id}-access.csv`, onExport());
            notify(t('person.exported'), UiTone.Success);
          }}
        >
          {t('view.export')}
        </UiButton>
      )}
    </div>
  );
}
