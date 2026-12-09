import { useId, useState } from 'react';
import { cx } from '../../utils/cx.util';
import { UiIcon } from '../../ui-icon/components/UiIcon';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import '../styles/ui-section.scss';
import { UiHeadingLevel } from '../enums/ui-heading-level.enum';
import type { UiSectionProps } from '../interfaces/ui-section-props.interface';

/**
 * A titled region of a page; the heading names the region for screen readers.
 * With `collapsible` the heading is a button that opens and closes the body (aria-expanded).
 */
export function UiSection({ title, icon, level: Heading = UiHeadingLevel.H2, card = false, actions, lead, live, collapsible = false, defaultOpen = true, open: controlled, onOpenChange, toggleLabel, children }: UiSectionProps) {
  const id = useId();
  const bodyId = `${id}-body`;
  const [inner, setInner] = useState(defaultOpen);
  const open = controlled ?? inner;
  const setOpen = (next: boolean): void => {
    setInner(next);
    onOpenChange?.(next);
  };
  const shown = !collapsible || open;
  const label = (
    <>
      {icon && <UiIcon name={icon} />}
      {title}
    </>
  );
  return (
    <section className={cx('ui-section', card && 'ui-section--card', collapsible && 'ui-section--collapsible', shown && 'is-open')} aria-labelledby={id} aria-live={live ? 'polite' : undefined}>
      <div className="ui-section__head">
        <Heading id={id} className="ui-section__title">
          {collapsible ? (
            <button type="button" className="ui-section__toggle" aria-expanded={open} aria-controls={bodyId} aria-label={toggleLabel ? `${toggleLabel(open)} ${title}` : undefined} onClick={() => setOpen(!open)}>
              {label}
              <UiIcon name={IconName.ChevronDown} className="ui-section__chevron" />
            </button>
          ) : label}
        </Heading>
        {actions && <div className="ui-section__actions">{actions}</div>}
      </div>
      <div id={bodyId} className="ui-section__body" hidden={!shown}>
        {lead && <p className="ui-section__lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
