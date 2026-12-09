import { cx } from '../../utils/cx.util';
import { UiIcon } from '../../ui-icon/components/UiIcon';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import { TONE_ICON } from '../../ui-tone/constants/ui-tone.constants';
import { UiTone } from '../../ui-tone/enums/ui-tone.enum';
import '../styles/ui-inline-alert.scss';
import type { UiInlineAlertProps } from '../interfaces/ui-inline-alert-props.interface';

export function UiInlineAlert({ tone = UiTone.Info, icon, live = false, id, children }: UiInlineAlertProps) {
  return (
    <div id={id} className={cx('ui-alert', `ui-alert--${tone}`)} role={live ? 'alert' : undefined}>
      <UiIcon name={icon ?? TONE_ICON[tone] ?? IconName.Info} />
      <div className="ui-alert__body">{children}</div>
    </div>
  );
}
