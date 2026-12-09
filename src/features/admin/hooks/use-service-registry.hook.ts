import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import { DiffChange } from '../../../core/data/enums/diff-change.enum';
import { Domain } from '../../../core/data/enums/domain.enum';
import { Sensitivity } from '../../../core/data/enums/sensitivity.enum';
import { useApprovalActions } from '../../../core/data/hooks/use-approval-actions.hook';
import type { Approval } from '../../../core/data/interfaces/approval.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { loadBilingualJson } from '../../../core/data/services/bilingual-json.service';
import { REGISTRATION_DEMO } from '../constants/registration-demo.constants';
import { RegistrationEnvironment } from '../enums/registration-environment.enum';
import { RegistrationResult } from '../enums/registration-result.enum';
import { ServiceStatus } from '../enums/service-status.enum';
import type { ServiceRegistryData } from '../interfaces/service-registry-data.interface';
import type { ServiceVersion } from '../interfaces/service-version.interface';
import { latestApproval } from '../utils/latest-approval.util';

const PIPELINE = 'pipeline';
const subjectOf = (service: string, version: string): string => `${service}@${version}`;

/** A blocked version becomes ready once its registration item is approved by the role owners (B.5). */
function withApprovals(registry: ServiceRegistryData, approvals: readonly Approval[]): ServiceRegistryData {
  return {
    ...registry,
    services: registry.services.map((s) => {
      let changed = false;
      const versions = s.versions.map((v) => {
        if (v.result !== RegistrationResult.Blocked) return v;
        const item = latestApproval(approvals, ApprovalKind.Registration, subjectOf(s.id, v.version));
        if (item?.status !== ApprovalStatus.Approved) return v;
        changed = true;
        return { ...v, result: RegistrationResult.Accepted, blockedRoles: [] };
      });
      if (!changed) return s;
      const stillBlocked = versions.some((v) => v.result === RegistrationResult.Blocked);
      return { ...s, versions, status: s.status === ServiceStatus.Blocked && !stillBlocked ? ServiceStatus.NotPromoted : s.status };
    }),
  };
}

// Kept for the whole visit, so a simulated registration is still there after opening a resource and coming back.
let registry: ServiceRegistryData | null = null;
let loading = false;
const listeners = new Set<() => void>();
const publish = (next: ServiceRegistryData): void => {
  registry = next;
  listeners.forEach((listener) => listener());
};
const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/**
 * The services and their registered versions (public/data/{en,ar}/services.json), and the demo registration.
 * Nothing here is typed in by an admin: in the real system every row comes from an Auth SDK call (SRS-SS-AUTHZ B.3).
 */
export function useServiceRegistry() {
  const raw = useSyncExternalStore(subscribe, () => registry);
  const { approvals, sel } = useAccessStore();
  const { submitApproval } = useApprovalActions();
  const data = useMemo(() => (raw ? withApprovals(raw, approvals) : raw), [raw, approvals]);

  useEffect(() => {
    if (registry || loading) return;
    loading = true;
    loadBilingualJson<ServiceRegistryData>('services')
      .then(publish)
      .catch(() => publish({ services: [], log: [] }))
      .finally(() => { loading = false; });
  }, []);

  /**
   * Registers the demo version in UAT. A removed permission still used by a role blocks it (AS-CAT-04), and the
   * pipeline raises a registration item for the owners of those roles (unless one is already waiting).
   */
  const simulate = (rolesUsingRemoved: string[]): ServiceVersion | null => {
    if (!registry) return null;
    const at = new Date().toISOString();
    const blocked = rolesUsingRemoved.length > 0;
    const version: ServiceVersion = {
      version: REGISTRATION_DEMO.version,
      registeredAt: at,
      promotedAt: null,
      hash: REGISTRATION_DEMO.hash,
      added: [...REGISTRATION_DEMO.added],
      removed: [...REGISTRATION_DEMO.removed],
      result: blocked ? RegistrationResult.Blocked : RegistrationResult.Accepted,
      blockedRoles: rolesUsingRemoved,
    };
    publish({
      services: registry.services.map((s) =>
        s.id !== REGISTRATION_DEMO.service
          ? s
          : { ...s, uat: version.version, lastRegistration: at, status: blocked ? ServiceStatus.Blocked : ServiceStatus.NotPromoted, versions: [version, ...s.versions.filter((v) => v.version !== version.version)] },
      ),
      log: [
        { id: `reg-demo-${Date.now()}`, at, service: REGISTRATION_DEMO.service, version: version.version, environment: RegistrationEnvironment.Uat, hash: version.hash, result: version.result },
        ...registry.log,
      ],
    });
    if (blocked) {
      const subjectId = subjectOf(REGISTRATION_DEMO.service, version.version);
      const open = latestApproval(approvals, ApprovalKind.Registration, subjectId);
      if (open?.status !== ApprovalStatus.Waiting) {
        const service = registry.services.find((s) => s.id === REGISTRATION_DEMO.service);
        const roleDomains = rolesUsingRemoved.map((id) => sel.findRole(id)?.domain).filter((d): d is Domain => !!d);
        const owners = roleDomains.filter((d) => d !== Domain.Platform);
        const roleNames = rolesUsingRemoved.map((id) => sel.findRole(id)?.name ?? { en: id, ar: id });
        submitApproval({
          kind: ApprovalKind.Registration,
          subjectId,
          title: { en: `${REGISTRATION_DEMO.service} ${version.version} removes a permission still in use`, ar: `الإصدار ${version.version} من ${REGISTRATION_DEMO.service} يحذف صلاحية ما زالت مستخدمة` },
          domain: service?.domain ?? Domain.AnimalHealth,
          risk: Sensitivity.High,
          ownerDomains: owners.length ? owners : [service?.domain ?? Domain.AnimalHealth],
          submittedBy: PIPELINE,
          changes: [{ en: 'The new version stays not ready until the role owners approve', ar: 'يبقى الإصدار الجديد غير جاهز حتى يعتمده ملاك الأدوار' }],
          diff: [
            ...version.added.map((k) => ({ change: DiffChange.Added, text: { en: `Permission ${k}`, ar: `الصلاحية ${k}` } })),
            ...version.removed.map((k) => ({
              change: DiffChange.Removed,
              text: { en: `Permission ${k}, used by ${roleNames.map((n) => n.en).join(', ')}`, ar: `الصلاحية ${k}، يستخدمها ${roleNames.map((n) => n.ar).join('، ')}` },
            })),
          ],
          checks: [{ id: 'in-use', ok: false, text: { en: `The removed permission is still used by ${rolesUsingRemoved.length} published role(s)`, ar: `ما زال ${rolesUsingRemoved.length} من الأدوار المنشورة يستخدم الصلاحية المحذوفة` } }],
        });
      }
    }
    return version;
  };

  const simulated = data?.services.some((s) => s.id === REGISTRATION_DEMO.service && s.versions.some((v) => v.version === REGISTRATION_DEMO.version)) ?? false;
  return { data, simulate, simulated };
}
