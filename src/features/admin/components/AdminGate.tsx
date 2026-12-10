import type { ReactNode } from 'react';
import { canSeePage } from '../../../core/authz/utils/page-access.util';
import { userPermissions } from '../../../core/authz/services/permission.service';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import { IdentityProvider } from '../../../core/data/enums/identity-provider.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { openSaviynt } from '../utils/open-saviynt.util';
import { SaviyntSimMode } from '../enums/saviynt-sim-mode.enum';
import { Page } from '../../layout/components/Page';
import { PageWidth } from '../../layout/enums/page-width.enum';
import { IconName, UiBadge, UiButton, UiButtonVariant, UiEmptyState, UiInlineAlert, UiKeyValue, UiSection, UiTone, useToast } from '../../../shared/ui';

/**
 * SRS-SS-AUTHZ B.1 and B-01. A staff member with no Access Management role sees only how to get one, and no menu
 * (the Shell hides it). An admin who opens a page their role does not have (by its address) is told so.
 */
export function AdminGate({ path, children }: { path: RoutePath; children: ReactNode }) {
  const { t } = useI18n();
  const { person } = useSession();
  const hasAny = userPermissions(person).length > 0;
  if (hasAny && canSeePage(path, person)) return <>{children}</>;
  if (hasAny) {
    return (
      <Page title={t('noPage.title')} lead={t('noPage.lead')} source="SRS-SS-AUTHZ B.1" width={PageWidth.Narrow}>
        <UiEmptyState icon={IconName.Lock} text={t('noPage.body')} action={<UiButton to={RoutePath.AdminHome} variant={UiButtonVariant.Secondary}>{t('noPage.home')}</UiButton>} />
      </Page>
    );
  }
  return <NoAccessPage />;
}

/** Wireframe B-01: name, the message, roles (none), pending requests, identity source, and how to get access. */
function NoAccessPage() {
  const { t, local } = useI18n();
  const { person } = useSession();
  const { approvals } = useAccessStore();
  const { notify } = useToast();
  const pending = approvals.filter((a) => a.subjectId === person?.id && a.status === ApprovalStatus.Waiting).length;
  const provider = person?.provider === IdentityProvider.DgeEntraId || !person ? 'signIn.provider.dge' : 'signIn.provider.local';

  return (
    <Page title={t('noAccess.title')} lead={t('noAccess.lead')} source="Wireframe B-01" width={PageWidth.Narrow}>
      <UiSection title={person ? local(person.name) : t('noAccess.you')} icon={IconName.User} card actions={<UiBadge>{t('people.status.noAccess')}</UiBadge>}>
        <p>{t('noAccess.body')}</p>
        <UiKeyValue
          items={[
            { id: 'roles', label: t('noAccess.roles'), value: t('noAccess.none') },
            { id: 'pending', label: t('noAccess.pending'), value: pending > 0 ? t('noAccess.pendingCount', { count: pending }) : t('noAccess.none') },
            { id: 'source', label: t('noAccess.source'), value: t(provider) },
          ]}
        />
      </UiSection>

      <UiSection title={t('noAccess.howTitle')} icon={IconName.Key} card>
        <p className="u-muted">{t('noAccess.how')}</p>
        <div className="u-cluster">
          <UiButton icon={IconName.Link} onClick={() => openSaviynt(SaviyntSimMode.Request, person?.id)}>{t('noAccess.request')}</UiButton>
          <UiButton icon={IconName.Mail} variant={UiButtonVariant.Secondary} onClick={() => notify(t('noAccess.deskContacted'), UiTone.Info)}>{t('noAccess.contactDesk')}</UiButton>
        </div>
      </UiSection>

      <UiInlineAlert>{t('noAccess.changes')}</UiInlineAlert>
    </Page>
  );
}
