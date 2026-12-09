/** A resource attribute that rules may use; filterable ones can narrow lists. */
export interface ResourceAttribute {
  key: string;
  filterable: boolean;
  /** Policy ids that use this attribute. */
  policies: string[];
}
