import { useEffect, useState } from 'react';
import { cx } from '../../utils/cx.util';
import { UiIcon } from '../../ui-icon/components/UiIcon';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import { UiIconSize } from '../../ui-icon/enums/ui-icon-size.enum';
import { UiLoaderMode } from '../enums/ui-loader-mode.enum';
import '../styles/ui-loader.scss';
import type { UiLoaderProps } from '../interfaces/ui-loader-props.interface';
import type { UiLoaderErrorProps } from '../interfaces/ui-loader-error-props.interface';

const LOGO = './brand/adafsa-logo.png';
const EMBLEM = './brand/favicon.png';

/**
 * The brand loader: the ADAFSA emblem on a white disc, slowly turning, inside a glowing halo and a
 * gradient ring that sweeps round it with an orbiting dot; on the full screen the logo, the text and a
 * shimmering bar follow. One status region reads the text once; after a while it says loading is slow.
 * With reduced motion everything stands still.
 */
export function UiLoader({ label, slowLabel, slowAfterMs = 4000, mode = UiLoaderMode.Inline }: UiLoaderProps) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!slowLabel) return;
    const timer = window.setTimeout(() => setSlow(true), slowAfterMs);
    return () => window.clearTimeout(timer);
  }, [slowLabel, slowAfterMs]);

  return (
    <div className={cx('ui-loader', `ui-loader--${mode}`)} role="status" aria-live="polite" aria-busy="true">
      <div className="ui-loader__orb" aria-hidden="true">
        <span className="ui-loader__halo" />
        <span className="ui-loader__track" />
        <span className="ui-loader__ring" />
        <span className="ui-loader__orbit"><i /></span>
        <span className="ui-loader__disc">
          <img className="ui-loader__emblem" src={EMBLEM} alt="" width="64" height="64" />
        </span>
      </div>
      {mode === UiLoaderMode.Screen && <img className="ui-loader__logo" src={LOGO} alt="" width="212" height="80" />}
      <p className="ui-loader__text">{label}<span className="ui-loader__dots" aria-hidden="true"><i /><i /><i /></span></p>
      <div className="ui-loader__bar" aria-hidden="true"><span /></div>
      {slow && slowLabel && <p className="ui-loader__slow">{slowLabel}</p>}
    </div>
  );
}

/** When loading fails: says so and offers to try again. */
export function UiLoaderError({ title, text, action }: UiLoaderErrorProps) {
  return (
    <div className="ui-loader ui-loader--screen" role="alert">
      <img className="ui-loader__logo" src={LOGO} alt="" width="212" height="80" />
      <UiIcon name={IconName.Alert} size={UiIconSize.Lg} className="ui-loader__error-icon" />
      <h1 className="ui-loader__title">{title}</h1>
      <p className="ui-loader__text">{text}</p>
      {action}
    </div>
  );
}
