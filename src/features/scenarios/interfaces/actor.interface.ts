import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';

/** A person or system that takes part in a flow (public/data/{en,ar}/actors.json). */
export interface Actor {
  id: string;
  name: LocalText;
}
