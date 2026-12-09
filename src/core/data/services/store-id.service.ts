let sequence = 1100;

/** A new id for something the store creates at run time, such as CR-1101 or EV-1102. */
export function nextStoreId(prefix: string): string {
  sequence += 1;
  return `${prefix}-${sequence}`;
}
