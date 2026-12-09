import type { UiTreeNode } from '../interfaces/ui-tree-node.interface';

/** Keeps the nodes whose text matches, or that hold a match; a matching group keeps all its children. */
export function treeFilter(nodes: UiTreeNode[], query: string): UiTreeNode[] {
  const q = query.trim().toLocaleLowerCase();
  if (!q) return nodes;
  return nodes.flatMap((n) => {
    if (n.text.toLocaleLowerCase().includes(q)) return [n];
    const kids = treeFilter(n.children ?? [], q);
    return kids.length ? [{ ...n, children: kids }] : [];
  });
}
