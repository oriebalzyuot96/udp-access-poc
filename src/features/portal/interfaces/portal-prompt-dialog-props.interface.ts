import type { PortalPrompt } from '../enums/portal-prompt.enum';

export interface PortalPromptDialogProps {
  prompt: PortalPrompt | null;
  /** The legacy application of a local account. */
  app: string | null;
  onClose: () => void;
}
