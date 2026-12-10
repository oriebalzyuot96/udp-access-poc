/**
 * AS-APP-02: each value of the udp_apps claim maps to a platform role and version. Held in this service, changed only
 * through a change request with maker-checker approval, and published in the bundle.
 */
export const UDP_APPS_MAPPING: { value: string; roleId: string; version: number }[] = [
  { value: 'learning-hub', roleId: 'r-app-learning-hub', version: 1 },
  { value: 'smart-subsidy-feed', roleId: 'r-app-subsidy-feed', version: 1 },
  { value: 'cfms', roleId: 'r-app-cfms', version: 1 },
  { value: 'zadna-rating', roleId: 'r-app-zadna', version: 1 },
];
