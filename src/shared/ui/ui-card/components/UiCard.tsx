import { cx } from '../../utils/cx.util';
import { UiCardElement } from '../enums/ui-card-element.enum';
import { UiCardVariant } from '../enums/ui-card-variant.enum';
import '../styles/ui-card.scss';
import type { UiCardProps } from '../interfaces/ui-card-props.interface';

export function UiCard({ as: Tag = UiCardElement.Div, variant = UiCardVariant.Default, className, labelledBy, children }: UiCardProps) {
  return (
    <Tag className={cx('ui-card', `ui-card--${variant}`, className)} aria-labelledby={labelledBy}>
      {children}
    </Tag>
  );
}
