import { useId, useRef, type KeyboardEvent } from 'react';
import { cx } from '../../utils/cx.util';
import { rovingStep } from '../../utils/roving-step.util';
import { UiIcon } from '../../ui-icon/components/UiIcon';
import '../styles/ui-tabs.scss';
import type { UiTabsProps } from '../interfaces/ui-tabs-props.interface';

/**
 * Tabs as the ARIA pattern describes them: one tab stop, arrows (mirrored in Arabic), Home and End
 * move and select, and the panel is labelled by its tab.
 */
export function UiTabs<T extends string>({ label, tabs, value, onChange, children }: UiTabsProps<T>) {
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = Math.max(0, tabs.findIndex((tab) => tab.value === value));
  const tabId = (v: T) => `${base}-tab-${v}`;
  const panelId = `${base}-panel`;

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    const next = rovingStep(event, current, tabs.length);
    const tab = next === null ? undefined : tabs[next];
    if (next === null || !tab) return;
    event.preventDefault();
    onChange(tab.value);
    refs.current[next]?.focus();
  };

  return (
    <div className="ui-tabs">
      <div className="ui-tabs__list" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {tabs.map((tab, i) => {
          const selected = i === current;
          return (
            <button
              key={tab.value}
              ref={(el) => { refs.current[i] = el; }}
              id={tabId(tab.value)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              className={cx('ui-tabs__tab', selected && 'is-selected')}
              onClick={() => onChange(tab.value)}
            >
              {tab.icon && <UiIcon name={tab.icon} />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
      <div id={panelId} className="ui-tabs__panel" role="tabpanel" aria-labelledby={tabs[current] ? tabId(tabs[current].value) : undefined} tabIndex={0} key={value}>
        {children}
      </div>
    </div>
  );
}
