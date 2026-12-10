import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { Portal } from '../../../core/data/enums/portal.enum';
import { ReasonCode } from '../../../core/data/enums/reason-code.enum';
import { IconName } from '../../../shared/ui';
import { ReportTab } from '../enums/report-tab.enum';
import { ReportWhoView } from '../enums/report-who-view.enum';

export const REPORT_TAB: Record<ReportTab, { label: TranslationKey; icon: IconName }> = {
  [ReportTab.WhoCanDo]: { label: 'reports.tab.who', icon: IconName.Users },
  [ReportTab.Reconciliation]: { label: 'reports.tab.reconciliation', icon: IconName.Rotate },
  [ReportTab.Dormant]: { label: 'reports.tab.dormant', icon: IconName.Clock },
  [ReportTab.Denials]: { label: 'reports.tab.denials', icon: IconName.XCircle },
  [ReportTab.Audit]: { label: 'reports.tab.audit', icon: IconName.List },
  [ReportTab.Delegations]: { label: 'reports.tab.delegations', icon: IconName.Building },
  [ReportTab.Accounts]: { label: 'reports.tab.accounts', icon: IconName.Key },
  [ReportTab.Controls]: { label: 'reports.tab.controls', icon: IconName.Shield },
  [ReportTab.External]: { label: 'reports.tab.external', icon: IconName.Building },
};

export const REPORT_WHO_VIEW_LABEL: Record<ReportWhoView, TranslationKey> = {
  [ReportWhoView.Person]: 'reports.who.byPerson',
  [ReportWhoView.Role]: 'reports.who.byRole',
  [ReportWhoView.Permission]: 'reports.who.byPermission',
  [ReportWhoView.Domain]: 'reports.who.byDomain',
  [ReportWhoView.OrgUnit]: 'reports.who.byUnit',
};

export const REPORT_PORTAL_LABEL: Record<Portal, TranslationKey> = {
  [Portal.Admin]: 'reports.portal.admin',
  [Portal.Public]: 'reports.portal.public',
};

/** Short staff names of the reasons. Reports show these, never the code itself. */
export const REPORT_REASON_LABEL: Record<ReasonCode, TranslationKey> = {
  [ReasonCode.TokenInvalid]: 'reports.reason.tokenInvalid',
  [ReasonCode.StepUpRequired]: 'reports.reason.stepUp',
  [ReasonCode.UpgradeRequired]: 'reports.reason.upgrade',
  [ReasonCode.PolicyUnavailable]: 'reports.reason.unavailable',
  [ReasonCode.ChannelNotAllowed]: 'reports.reason.channel',
  [ReasonCode.EstablishmentNotDelegated]: 'reports.reason.notDelegated',
  [ReasonCode.LicenceInvalid]: 'reports.reason.licence',
  [ReasonCode.AccessSuspended]: 'reason.access_suspended',
  [ReasonCode.AccessEnded]: 'reason.access_ended',
  [ReasonCode.MissingPermission]: 'reports.reason.missingPermission',
  [ReasonCode.OutOfScope]: 'reports.reason.outOfScope',
  [ReasonCode.NotOwner]: 'reports.reason.notOwner',
  [ReasonCode.PolicyFailed]: 'reports.reason.policyFailed',
  [ReasonCode.SodViolation]: 'reports.reason.sod',
  [ReasonCode.FieldMasked]: 'reports.reason.fieldMasked',
};
