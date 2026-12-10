import { REGION_LABEL } from '../../../core/authz/constants/labels.constants';
import { ReasonCode } from '../../../core/data/enums/reason-code.enum';
import type { StepTrace } from '../../../core/authz/interfaces/step-trace.interface';
import type { SimulatorRemedyDeps } from '../interfaces/simulator-remedy-deps.interface';

/**
 * The remedy of a failed or masked step, for administrators (AS-DEC-10): the role, scope, delegation or approver that
 * would allow it. Shown only inside the simulator, next to the reason code.
 */
export function simulatorRemedy(step: StepTrace, deps: SimulatorRemedyDeps): string | null {
  const { t, local, sel, record } = deps;
  const list = (items: string[]): string => items.join(t('common.listSeparator'));
  const roleNames = (ids: string[]): string => list(ids.map((id) => { const r = sel.findRole(id); return r ? local(r.name) : id; }));
  switch (step.reason) {
    case null:
      return null;
    case ReasonCode.TokenInvalid:
      return t('simulator.remedy.token');
    case ReasonCode.AccessSuspended:
    case ReasonCode.AccessEnded:
      return t('simulator.remedy.udpAccess');
    case ReasonCode.StepUpRequired:
      return t('simulator.remedy.stepUp');
    case ReasonCode.UpgradeRequired:
      return t('simulator.remedy.upgrade');
    case ReasonCode.PolicyUnavailable:
      return t('simulator.remedy.unavailable');
    case ReasonCode.ChannelNotAllowed:
      return t('simulator.remedy.channel');
    case ReasonCode.EstablishmentNotDelegated: {
      const est = step.evidence[0] ? sel.findEstablishment(step.evidence[0]) : undefined;
      return t('simulator.remedy.delegation', { establishment: est ? local(est.name) : (step.evidence[0] ?? '') });
    }
    case ReasonCode.LicenceInvalid:
      return t('simulator.remedy.licence');
    case ReasonCode.MissingPermission:
      return step.evidence.length ? t('simulator.remedy.role', { roles: roleNames(step.evidence) }) : t('simulator.remedy.noRole');
    case ReasonCode.OutOfScope:
      return t('simulator.remedy.scope', { region: t(REGION_LABEL[record.region]) });
    case ReasonCode.NotOwner:
      return t('simulator.remedy.owner');
    case ReasonCode.PolicyFailed: {
      const name = step.evidence[0] ? deps.policyName(step.evidence[0]) : undefined;
      return t('simulator.remedy.policy', { policy: name ? local(name) : (step.evidence[0] ?? '') });
    }
    case ReasonCode.SodViolation:
      return t('simulator.remedy.conflict');
    case ReasonCode.FieldMasked:
      return t('simulator.remedy.masked', { fields: list(step.evidence) });
  }
}
