export interface UiPasswordFieldProps {
  label: string;
  /** Example text shown while the field is empty; never a replacement for the label. */
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  /** Signing in: current-password; choosing one: new-password (lets password managers suggest one). */
  autoComplete: 'current-password' | 'new-password';
  /** Names of the show/hide button. */
  revealLabel: { show: string; hide: string };
  /** Shown under the field while Caps Lock is on. */
  capsLockLabel: string;
  error?: string | null;
  hint?: string;
  required?: boolean;
  autoFocus?: boolean;
}
