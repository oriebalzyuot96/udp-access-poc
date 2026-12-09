/**
 * AS-APP-02: each value of the udp_apps claim maps to a platform role and version. Held in this service, changed only
 * through a change request with maker-checker approval, and published in the bundle.
 */
export const UDP_APPS_MAPPING: { value: string; roleId: string; version: number }[] = [
  { value: 'training', roleId: 'r-app-training', version: 1 },
  { value: 'supplier-dashboard', roleId: 'r-app-supplier', version: 1 },
  { value: 'self-inspection', roleId: 'r-app-self-inspector', version: 1 },
  { value: 'scime', roleId: 'r-app-scime', version: 1 },
];
