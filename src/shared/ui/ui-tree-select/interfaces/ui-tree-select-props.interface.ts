import type { UiTreeNode } from './ui-tree-node.interface';
import type { UiTreeSelectLabels } from './ui-tree-select-labels.interface';

export interface UiTreeSelectProps {
  /** Names the tree for screen readers. */
  label: string;
  nodes: UiTreeNode[];
  /** Ids of the selected leaves. */
  selected: string[];
  onChange: (next: string[]) => void;
  labels: UiTreeSelectLabels;
  disabled?: boolean;
  /** Open every group at first (default: only the top level). */
  expandAll?: boolean;
}
