import type { UiTreeNode } from '../interfaces/ui-tree-node.interface';

/** The selectable leaves under a node (itself when it is one). Read-only nodes are never leaves. */
export function treeLeaves(node: UiTreeNode): UiTreeNode[] {
  if (node.readonly) return [];
  const kids = (node.children ?? []).filter((c) => !c.readonly);
  return kids.length ? kids.flatMap(treeLeaves) : [node];
}
