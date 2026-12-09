export interface ServicesFilterState {
  search: string;
  domains: ReadonlySet<string>;
  sensitivities: ReadonlySet<string>;
  portals: ReadonlySet<string>;
}
