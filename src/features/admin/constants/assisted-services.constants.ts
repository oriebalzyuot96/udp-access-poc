/**
 * FR-AST-02: what a service-centre employee may do in an assisted session. Only services marked for assisted mode; a
 * farm transfer needs the owner’s own UAE PASS signature, so it stays out.
 */
export const ASSISTED_SERVICES: { permission: string; allowed: boolean }[] = [
  { permission: 'ah:farm:read', allowed: true },
  { permission: 'ah:vaccination:read', allowed: true },
  { permission: 'lic:permit:read', allowed: true },
  { permission: 'lic:permit:submit', allowed: true },
  { permission: 'ah:farm:update', allowed: false },
  { permission: 'ah:farm:transfer', allowed: false },
];
