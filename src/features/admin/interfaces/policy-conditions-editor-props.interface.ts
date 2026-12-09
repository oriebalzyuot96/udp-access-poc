import type { PolicyConditionGroup } from './policy-condition-group.interface';

export interface PolicyConditionsEditorProps {
  groups: PolicyConditionGroup[];
  /** Without it the conditions are shown read-only. */
  onChange?: (groups: PolicyConditionGroup[]) => void;
  /** The policy covers a list or search permission: only filterable attributes may be picked (AS-DEC-07). */
  listOnly: boolean;
}
