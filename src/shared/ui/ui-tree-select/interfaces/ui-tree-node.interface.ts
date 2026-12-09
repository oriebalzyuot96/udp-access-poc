import type { ReactNode } from 'react';

/** One node of a UiTreeSelect. A node with selectable children is a group; its checkbox selects all of them. */
export interface UiTreeNode {
  id: string;
  label: ReactNode;
  /** Plain text the search matches. */
  text: string;
  meta?: ReactNode;
  end?: ReactNode;
  children?: UiTreeNode[];
  /** Shown for information, not selectable: it comes with its parent (a task's permissions). */
  readonly?: boolean;
  disabled?: boolean;
}
