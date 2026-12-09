/**
 * The "Simulate a registration" demo (SRS-SS-AUTHZ B.3, AS-CAT-04): Animal Health registers a new version that adds
 * one permission and removes one that published roles still use, so the version is blocked.
 */
export const REGISTRATION_DEMO = {
  service: 'animal-health-svc',
  version: '3.3.0',
  hash: 'sha256:d17a…b5e0',
  added: ['ah:farm:read-history'],
  removed: ['ah:farm:transfer'],
} as const;
