import type { ReactNode } from 'react';
import { PERM_APPROVE_ROLES, PERM_MANAGE_ROLES, useHeldPermissions } from '../../../core/authz/hooks/access.hooks';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { Page } from '../../layout/components/Page';
import { PageWidth } from '../../layout/enums/page-width.enum';
import { IconName, UiButton, UiButtonVariant, UiEmptyState } from '../../../shared/ui';

/** Wireframe B-01: a staff member with no Access Management role sees how to get one, and nothing else. */
export function AdminGate({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const { person } = useSession();
  const held = useHeldPermissions(person);
  if (held.has(PERM_MANAGE_ROLES) || held.has(PERM_APPROVE_ROLES)) return <>{children}</>;
  return (
    <Page title={t('noAccess.title')} lead={t('noAccess.lead')} source="Wireframe B-01" width={PageWidth.Narrow}>
      <UiEmptyState
        icon={IconName.Lock}
        text={t('noAccess.body')}
        action={<UiButton to={RoutePath.SignIn} variant={UiButtonVariant.Secondary}>{t('noAccess.switch')}</UiButton>}
      />
    </Page>
  );
}
