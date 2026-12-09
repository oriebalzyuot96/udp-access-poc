import { UiIcon } from '../../ui-icon/components/UiIcon';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import { UiIconSize } from '../../ui-icon/enums/ui-icon-size.enum';
import '../styles/ui-empty-state.scss';
import type { UiEmptyStateProps } from '../interfaces/ui-empty-state-props.interface';

export function UiEmptyState({ icon = IconName.CheckCircle, title, text, action }: UiEmptyStateProps) {
  return (
    <div className="ui-empty">
      <UiIcon name={icon} size={UiIconSize.Lg} />
      {title && <p className="ui-empty__title">{title}</p>}
      <p>{text}</p>
      {action}
    </div>
  );
}
