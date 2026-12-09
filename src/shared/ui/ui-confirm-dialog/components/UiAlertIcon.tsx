import { UiIcon } from '../../ui-icon/components/UiIcon';
import { UiIconSize } from '../../ui-icon/enums/ui-icon-size.enum';
import '../styles/ui-confirm-dialog.scss';
import type { UiAlertIconProps } from '../interfaces/ui-alert-icon-props.interface';

/** The big picture on top of a confirmation: a tinted disc, a ring that pulses once, the icon popping in. */
export function UiAlertIcon({ icon, tone }: UiAlertIconProps) {
  return (
    <span className={`ui-alert-icon ui-alert-icon--${tone}`} aria-hidden="true">
      <span className="ui-alert-icon__ring" />
      <UiIcon name={icon} size={UiIconSize.Lg} className="ui-alert-icon__glyph" />
    </span>
  );
}
