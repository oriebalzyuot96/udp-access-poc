import type { ProfileSourceRow } from '../interfaces/profile-source-row.interface';

/** FRS-UDP-UM 11.2 (UM-FR-006, UM-OP-02, UM-OP-04): each item of profile information, its source, changer and readers. */
export const PROFILE_SOURCES: ProfileSourceRow[] = [
  { id: 'name', item: 'profile.item.name', source: 'profile.source.identity', changedBy: 'profile.by.nobody', seenBy: 'profile.seen.admins' },
  { id: 'unit', item: 'profile.item.unit', source: 'profile.source.hr', changedBy: 'profile.by.nobody', seenBy: 'profile.seen.admins' },
  { id: 'contact', item: 'profile.item.contact', source: 'profile.source.user', changedBy: 'profile.by.user', seenBy: 'profile.seen.userAdmins' },
  { id: 'preferences', item: 'profile.item.preferences', source: 'profile.source.user', changedBy: 'profile.by.user', seenBy: 'profile.seen.user' },
  { id: 'roles', item: 'profile.item.roles', source: 'profile.source.saviynt', changedBy: 'profile.by.admins', seenBy: 'profile.seen.userAdminsAuditor' },
  { id: 'establishments', item: 'profile.item.establishments', source: 'profile.source.delegation', changedBy: 'profile.by.delegation', seenBy: 'profile.seen.userOwnerAdmins' },
  { id: 'applications', item: 'profile.item.applications', source: 'profile.source.migration', changedBy: 'profile.by.admins', seenBy: 'profile.seen.userAdmins' },
  { id: 'status', item: 'profile.item.status', source: 'profile.source.udp', changedBy: 'profile.by.admins', seenBy: 'profile.seen.userAdmins' },
];
