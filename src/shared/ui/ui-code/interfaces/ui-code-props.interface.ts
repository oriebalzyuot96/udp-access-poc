export interface UiCodeProps {
  /** Names the block for screen readers, e.g. "Response body". */
  label: string;
  /** A string is shown as it is; anything else as indented JSON. */
  value: unknown;
  /** Caps the height; the block scrolls inside. */
  maxRows?: number;
}
