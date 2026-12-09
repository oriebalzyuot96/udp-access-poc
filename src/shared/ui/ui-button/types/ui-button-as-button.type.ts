import type { UiButtonBase } from '../interfaces/ui-button-base.interface';
import type { ButtonHTMLAttributes } from 'react';
import type { UiButtonType } from '../enums/ui-button-type.enum';

export type UiButtonAsButton = UiButtonBase &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'children' | 'className'> & { to?: undefined; type?: UiButtonType };
