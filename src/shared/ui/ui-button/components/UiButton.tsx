import { Link } from 'react-router';
import { useAppearance } from '../../../../core/appearance/providers/AppearanceProvider';
import { SoundCue } from '../../../../core/appearance/enums/sound-cue.enum';
import { cx } from '../../utils/cx.util';
import { UiIcon } from '../../ui-icon/components/UiIcon';
import { UiButtonSize } from '../enums/ui-button-size.enum';
import { UiButtonType } from '../enums/ui-button-type.enum';
import { UiButtonVariant } from '../enums/ui-button-variant.enum';
import '../styles/ui-button.scss';
import type { UiButtonBase } from '../interfaces/ui-button-base.interface';
import type { UiButtonProps } from '../types/ui-button-props.type';

const classes = (p: UiButtonBase): string =>
  cx('ui-btn', `ui-btn--${p.variant ?? UiButtonVariant.Primary}`, `ui-btn--${p.size ?? UiButtonSize.Md}`, p.fullWidth && 'ui-btn--full', p.className);

/** A button, or a link that looks like one when `to` is given. Plays the click tick when sound is on. */
export function UiButton(props: UiButtonProps) {
  const { cue } = useAppearance();
  const body = (
    <>
      {props.icon && <UiIcon name={props.icon} />}
      <span>{props.children}</span>
      {props.iconEnd && <UiIcon name={props.iconEnd} />}
    </>
  );

  if (props.to !== undefined) {
    return (
      <Link to={props.to} className={classes(props)} onClick={() => cue(SoundCue.Tick)}>
        {body}
      </Link>
    );
  }

  const { variant: _v, size: _s, icon: _i, iconEnd: _e, fullWidth: _f, className: _c, children: _ch, type, onClick, ...rest } = props;
  return (
    <button
      {...rest}
      type={type ?? UiButtonType.Button}
      className={classes(props)}
      onClick={(event) => {
        cue(SoundCue.Tick);
        onClick?.(event);
      }}
    >
      {body}
    </button>
  );
}
