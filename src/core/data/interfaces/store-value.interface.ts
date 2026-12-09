import type { State } from './state.interface';
import type { AccessData } from './access-data.interface';
import type { AppSettings } from './app-settings.interface';
import type { Selectors } from '../types/selectors.type';
import type { Action } from '../types/action.type';

export interface StoreValue extends State {
  data: AccessData;
  settings: AppSettings;
  sel: Selectors;
  dispatch: (action: Action) => void;
}
