import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import { UiIcon } from '../../ui-icon/components/UiIcon';
import { UiSearchField } from '../../ui-search-field/components/UiSearchField';
import { cx } from '../../utils/cx.util';
import type { UiTreeNode } from '../interfaces/ui-tree-node.interface';
import type { UiTreeSelectProps } from '../interfaces/ui-tree-select-props.interface';
import { treeFilter } from '../utils/tree-filter.util';
import { treeLeaves } from '../utils/tree-leaves.util';
import '../styles/ui-tree-select.scss';

const ROW = '[data-tree-row]';

/**
 * A multi-select tree (WAI-ARIA tree pattern): a group's checkbox selects or clears all its leaves and shows
 * "mixed" when only some are picked. Search keeps matches and their groups. Keys: arrows move and open or close,
 * Space toggles, Home and End jump.
 */
export function UiTreeSelect({ label, nodes, selected, onChange, labels, disabled, expandAll }: UiTreeSelectProps) {
  const groups = useMemo(() => {
    const ids: string[] = [];
    const walk = (list: UiTreeNode[], depth: number): void => list.forEach((n) => {
      if (n.children?.length && (expandAll || depth === 0)) ids.push(n.id);
      if (n.children) walk(n.children, depth + 1);
    });
    walk(nodes, 0);
    return ids;
  }, [nodes, expandAll]);
  const [open, setOpen] = useState<Set<string>>(() => new Set(groups));
  const [query, setQuery] = useState('');
  const [focus, setFocus] = useState<string | null>(null);
  const treeRef = useRef<HTMLUListElement>(null);

  const chosen = useMemo(() => new Set(selected), [selected]);
  const shown = useMemo(() => treeFilter(nodes, query), [nodes, query]);
  const allLeaves = useMemo(() => nodes.flatMap(treeLeaves), [nodes]);
  const searching = query.trim() !== '';
  const isOpen = (id: string): boolean => searching || open.has(id);

  const state = (n: UiTreeNode): 'true' | 'false' | 'mixed' => {
    const leaves = treeLeaves(n);
    const on = leaves.filter((l) => chosen.has(l.id)).length;
    return on === 0 ? 'false' : on === leaves.length ? 'true' : 'mixed';
  };
  const toggle = (n: UiTreeNode): void => {
    if (disabled || n.readonly || n.disabled) return;
    const leaves = treeLeaves(n).filter((l) => !l.disabled).map((l) => l.id);
    const next = new Set(chosen);
    if (state(n) === 'true') leaves.forEach((id) => next.delete(id));
    else leaves.forEach((id) => next.add(id));
    onChange([...next]);
  };
  const setGroup = (id: string, on: boolean): void =>
    setOpen((s) => { const next = new Set(s); if (on) next.add(id); else next.delete(id); return next; });

  const rows = (): HTMLElement[] => [...(treeRef.current?.querySelectorAll<HTMLElement>(ROW) ?? [])];
  const moveTo = (el: HTMLElement | undefined): void => { if (el) { setFocus(el.dataset.id ?? null); el.focus(); } };
  const onKey = (e: KeyboardEvent<HTMLElement>, n: UiTreeNode, parent: string | null): void => {
    const list = rows();
    const at = list.indexOf(e.currentTarget);
    const hasKids = !!n.children?.length;
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const key = rtl && e.key === 'ArrowLeft' ? 'ArrowRight' : rtl && e.key === 'ArrowRight' ? 'ArrowLeft' : e.key;
    const handled = true;
    switch (key) {
      case 'ArrowDown': moveTo(list[at + 1]); break;
      case 'ArrowUp': moveTo(list[at - 1]); break;
      case 'Home': moveTo(list[0]); break;
      case 'End': moveTo(list[list.length - 1]); break;
      case 'ArrowRight':
        if (hasKids && !isOpen(n.id)) setGroup(n.id, true); else if (hasKids) moveTo(list[at + 1]);
        break;
      case 'ArrowLeft':
        if (hasKids && isOpen(n.id) && !searching) setGroup(n.id, false); else if (parent) moveTo(list.find((r) => r.dataset.id === parent));
        break;
      case ' ': case 'Enter': toggle(n); break;
      default: return;
    }
    if (handled) { e.preventDefault(); e.stopPropagation(); }
  };

  const firstId = shown[0]?.id ?? null;
  const render = (list: UiTreeNode[], level: number, parent: string | null, parentOn: boolean) =>
    list.map((n) => {
      const hasKids = !!n.children?.length;
      const expanded = hasKids && isOpen(n.id);
      const st = n.readonly ? (parentOn ? 'true' : 'false') : state(n);
      const tabbable = (focus ?? firstId) === n.id;
      return (
        <li
          key={n.id}
          role="treeitem"
          aria-level={level}
          aria-expanded={hasKids ? expanded : undefined}
          aria-checked={n.readonly ? undefined : st}
          aria-disabled={disabled || n.disabled || n.readonly || undefined}
          className={cx('ui-tree__item', n.readonly && 'is-readonly')}
        >
          <div
            className={cx('ui-tree__row', st === 'true' && 'is-on', st === 'mixed' && 'is-mixed')}
            data-tree-row=""
            data-id={n.id}
            tabIndex={tabbable ? 0 : -1}
            onKeyDown={(e) => onKey(e, n, parent)}
            onFocus={() => setFocus(n.id)}
            onClick={() => toggle(n)}
            style={{ '--level': level - 1 } as React.CSSProperties}
          >
            {hasKids ? (
              <button
                type="button"
                className="ui-tree__twisty"
                tabIndex={-1}
                aria-label={expanded ? labels.collapse : labels.expand}
                onClick={(e) => { e.stopPropagation(); setGroup(n.id, !expanded); }}
              >
                <UiIcon name={IconName.ChevronDown} />
              </button>
            ) : <span className="ui-tree__twisty is-leaf" aria-hidden="true" />}
            {n.readonly ? (
              <span className="ui-tree__mark" aria-hidden="true">{parentOn ? <UiIcon name={IconName.Check} /> : null}</span>
            ) : (
              <input
                className="ui-tree__box"
                type="checkbox"
                tabIndex={-1}
                aria-hidden="true"
                checked={st === 'true'}
                ref={(el) => { if (el) el.indeterminate = st === 'mixed'; }}
                disabled={disabled || n.disabled}
                onChange={() => toggle(n)}
                onClick={(e) => e.stopPropagation()}
              />
            )}
            <span className="ui-tree__text">
              <span className="ui-tree__label">{n.label}</span>
              {n.meta && <span className="ui-tree__meta">{n.meta}</span>}
            </span>
            {n.children?.some((c) => !c.readonly) && (
              <span className="ui-tree__count">{treeLeaves(n).filter((l) => chosen.has(l.id)).length}/{treeLeaves(n).length}</span>
            )}
            {n.end && <span className="ui-tree__end" onClick={(e) => e.stopPropagation()}>{n.end}</span>}
          </div>
          {expanded && (
            <ul role="group" className="ui-tree__group">
              {render(n.children ?? [], level + 1, n.id, st === 'true' || (n.readonly ? parentOn : false))}
            </ul>
          )}
        </li>
      );
    });

  const count = allLeaves.filter((l) => chosen.has(l.id)).length;
  return (
    <div className={cx('ui-tree', disabled && 'is-disabled')}>
      <div className="ui-tree__toolbar">
        <UiSearchField label={labels.search} placeholder={labels.search} value={query} onChange={setQuery} clearLabel={labels.clearSearch} />
        <div className="ui-tree__actions">
          <button type="button" className="ui-tree__action" onClick={() => setOpen(new Set(allGroupIds(nodes)))}><UiIcon name={IconName.Plus} />{labels.expandAll}</button>
          <button type="button" className="ui-tree__action" onClick={() => setOpen(new Set())}><UiIcon name={IconName.Minus} />{labels.collapseAll}</button>
          {!disabled && (
            <>
              <button type="button" className="ui-tree__action" onClick={() => onChange([...new Set([...selected, ...allLeaves.filter((l) => !l.disabled).map((l) => l.id)])])}><UiIcon name={IconName.CheckCircle} />{labels.selectAll}</button>
              <button type="button" className="ui-tree__action" onClick={() => onChange(selected.filter((id) => allLeaves.some((l) => l.id === id && l.disabled)))}><UiIcon name={IconName.XCircle} />{labels.clear}</button>
            </>
          )}
        </div>
        <p className="ui-tree__status" aria-live="polite">{labels.selected(count, allLeaves.length)}</p>
      </div>
      {shown.length === 0 ? (
        <p className="ui-tree__empty">{labels.noMatch}</p>
      ) : (
        <ul role="tree" aria-label={label} aria-multiselectable="true" className="ui-tree__root" ref={treeRef}>
          {render(shown, 1, null, false)}
        </ul>
      )}
    </div>
  );
}

function allGroupIds(nodes: UiTreeNode[]): string[] {
  return nodes.flatMap((n) => (n.children?.length ? [n.id, ...allGroupIds(n.children)] : []));
}
