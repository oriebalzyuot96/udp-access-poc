export enum DecideMode {
  /** As a service does it: stop at the first failed step. */
  Service = 'service',
  /** As the simulator does it: run every step and list every failure. */
  Explain = 'explain',
}
