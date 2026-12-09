import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';

/** A portal or app that holds a resource group. */
export interface PortalGroupPortal {
  id: string;
  name: LocalText;
  /** Used by customers and other outside parties: it can never reach an internal action. */
  external: boolean;
}
