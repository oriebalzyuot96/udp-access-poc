import { useAppearance } from '../../../../core/appearance/providers/AppearanceProvider';
import { SoundCue } from '../../../../core/appearance/enums/sound-cue.enum';
import { cx } from '../../utils/cx.util';
import { UiIcon } from '../../ui-icon/components/UiIcon';
import { UiIconSize } from '../../ui-icon/enums/ui-icon-size.enum';
import { UiButtonSize } from '../enums/ui-button-size.enum';
import '../styles/ui-button.scss';
import type { UiIconButtonProps } from '../interfaces/ui-icon-button-props.interface';

export function UiIconButton({ icon, label, text, size = UiButtonSize.Md, className, onClick, ...rest }: UiIconButtonProps) {
  const { cue } = useAppearance();
  return (
    <button
      type="button"
      {...rest}
      aria-label={label}
      className={cx('ui-icon-btn', `ui-icon-btn--${size}`, className)}
      onClick={(event) => {
        cue(SoundCue.Tick);
        onClick?.(event);
      }}
    >
      <UiIcon name={icon} size={size === UiButtonSize.Sm ? UiIconSize.Sm : UiIconSize.Md} />
      {text && <span className="ui-icon-btn__text" aria-hidden="true">{text}</span>}
    </button>
  );
}
