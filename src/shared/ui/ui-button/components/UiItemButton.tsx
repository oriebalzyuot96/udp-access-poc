import { useAppearance } from '../../../../core/appearance/providers/AppearanceProvider';
import { SoundCue } from '../../../../core/appearance/enums/sound-cue.enum';
import { cx } from '../../utils/cx.util';
import '../styles/ui-button.scss';
import type { UiItemButtonProps } from '../interfaces/ui-item-button-props.interface';

/**
 * A whole row or card that is clickable (an account to pick, a step to show, the menu's fold button).
 * It brings what every button shares: the radius, hover, focus ring and click tick; the content and
 * its layout come from the feature's own class.
 */
export function UiItemButton({ className, onClick, type, children, ...rest }: UiItemButtonProps) {
  const { cue } = useAppearance();
  return (
    <button
      {...rest}
      type={type ?? 'button'}
      className={cx('ui-item-btn', className)}
      onClick={(event) => {
        cue(SoundCue.Tick);
        onClick?.(event);
      }}
    >
      {children}
    </button>
  );
}
