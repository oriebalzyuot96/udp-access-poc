import { useId } from 'react';
import type { AppearanceGroupProps } from '../interfaces/appearance-group-props.interface';

/** One titled block of settings inside a panel tab. */
export function AppearanceGroup({ title, hint, children }: AppearanceGroupProps) {
  const id = useId();
  return (
    <section className="a11y-group" aria-labelledby={id}>
      <div className="a11y-group__head">
        <h3 id={id} className="a11y-group__title">{title}</h3>
        {hint && <p className="a11y-group__hint">{hint}</p>}
      </div>
      {children}
    </section>
  );
}
