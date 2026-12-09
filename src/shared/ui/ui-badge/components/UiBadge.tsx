import { cx } from '../../utils/cx.util';
import { UiIcon } from '../../ui-icon/components/UiIcon';
import { UiIconSize } from '../../ui-icon/enums/ui-icon-size.enum';
import { TONE_ICON } from '../../ui-tone/constants/ui-tone.constants';
import { UiTone } from '../../ui-tone/enums/ui-tone.enum';
import '../styles/ui-badge.scss';
import type { UiBadgeProps } from '../interfaces/ui-badge-props.interface';

/** A short status. The tone's icon goes with the colour, and the words say the state. */
export function UiBadge({ tone = UiTone.Neutral, children, className }: UiBadgeProps) {
  const icon = TONE_ICON[tone];
  return (
    <span className={cx('ui-badge', `ui-badge--${tone}`, className)}>
      {icon && <UiIcon name={icon} size={UiIconSize.Sm} />}
      <span>{children}</span>
    </span>
  );
}
