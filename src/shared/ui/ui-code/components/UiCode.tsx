import type { CSSProperties } from 'react';
import '../styles/ui-code.scss';
import type { UiCodeProps } from '../interfaces/ui-code-props.interface';

/** Read-only code or JSON. It scrolls on its own and can take focus so keyboard users can scroll it too. */
export function UiCode({ label, value, maxRows = 18 }: UiCodeProps) {
  const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
  return (
    <pre className="ui-code" dir="ltr" tabIndex={0} role="region" aria-label={label} style={{ '--code-rows': maxRows } as CSSProperties}>
      <code>{text}</code>
    </pre>
  );
}
