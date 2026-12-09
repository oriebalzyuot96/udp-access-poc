import type { UiCardElement } from '../enums/ui-card-element.enum';
import type { UiCardVariant } from '../enums/ui-card-variant.enum';
import type { ReactNode } from 'react';

export interface UiCardProps {
  as?: UiCardElement;
  variant?: UiCardVariant;
  className?: string;
  labelledBy?: string;
  children: ReactNode;
}
