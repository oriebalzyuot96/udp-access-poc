/** A record the previous owner of a farm tries to open after the transfer (FRS-UDP-UM V1.0 AC-UM-27). */
export interface FormerOwnerRow {
  id: string;
  label: string;
  /** True when the record belonged to the farm during his period of ownership. */
  ownedThen: boolean;
}
