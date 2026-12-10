import { RoutePath } from '../../../core/routes/enums/route-path.enum';

/**
 * SRS-SS-AUTHZ B.6.16: the delegation case is managed in the Delegation service, not in UDP. That service is not part of
 * this POC, so a simulated Delegation-service page opens in a new tab instead.
 */
export function openDelegationCase(delegationId: string): void {
  const query = new URLSearchParams({ delegation: delegationId });
  window.open(`${window.location.pathname}#${RoutePath.DelegationSim}?${query.toString()}`, '_blank', 'noopener');
}
