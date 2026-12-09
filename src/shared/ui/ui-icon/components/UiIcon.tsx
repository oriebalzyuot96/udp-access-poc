import { cx } from '../../utils/cx.util';
import { DIRECTIONAL_ICONS, ICON_SPRITE_URL } from '../constants/ui-icon.constants';
import { IconName } from '../enums/icon-name.enum';
import { UiIconSize } from '../enums/ui-icon-size.enum';
import '../styles/ui-icon.scss';
import type { UiIconProps } from '../interfaces/ui-icon-props.interface';

/**
 * One symbol from the sprite (public/icons.svg), drawn in currentColor so it follows every theme and
 * contrast mode. Decorative: the text next to it says what it means.
 */
export function UiIcon({ name, size = UiIconSize.Md, className }: UiIconProps) {
  // The fingerprint always means UAE PASS here, so it shows the real coloured mark.
  if (name === IconName.Fingerprint) return <span className={cx('ui-icon', `ui-icon--${size}`, 'ui-icon--mark', className)} aria-hidden="true" />;
  return (
    <svg
      className={cx('ui-icon', `ui-icon--${size}`, DIRECTIONAL_ICONS.has(name) && 'ui-icon--directional', className)}
      aria-hidden="true"
      focusable="false"
    >
      <use href={`${ICON_SPRITE_URL}#${name}`} />
    </svg>
  );
}
