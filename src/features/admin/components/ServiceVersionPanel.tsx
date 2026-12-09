import { useState } from 'react';
import { Link } from 'react-router';
import { DOMAIN_LABEL } from '../../../core/authz/constants/labels.constants';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { IconName, UiBadge, UiButton, UiButtonVariant, UiDropdown, UiEmptyState, UiHeadingLevel, UiInlineAlert, UiKeyValue, UiRowList, UiSection, UiTag, UiTone, type UiRow } from '../../../shared/ui';
import { REGISTRATION_RESULT } from '../constants/registration-result.constants';
import { SERVICE_STATUS } from '../constants/service-status.constants';
import { RegistrationResult } from '../enums/registration-result.enum';
import { useServiceCatalogue } from '../hooks/use-service-catalogue.hook';
import type { ServiceVersionPanelProps } from '../interfaces/service-version-panel-props.interface';
import { buildServiceManifest } from '../utils/service-manifest.util';
import { RegistrationManifestDialog } from './RegistrationManifestDialog';

/** One service: its versions, what a selected version added and removed and the result (AS-CAT-03, AS-CAT-04, AS-CAT-09). */
export function ServiceVersionPanel({ service }: ServiceVersionPanelProps) {
  const { t, local, formatDateTime } = useI18n();
  const { data, roles } = useAccessStore();
  const { resources, permissions, findPermission, findResource, rolesUsingPermission } = useServiceCatalogue();
  const [versionId, setVersionId] = useState(service.versions[0]?.version ?? '');
  const [manifestOpen, setManifestOpen] = useState(false);
  const version = service.versions.find((v) => v.version === versionId) ?? service.versions[0];
  const serving = service.versions.find((v) => v.result === RegistrationResult.Accepted);

  const permissionRow = (key: string, icon: IconName, removed: boolean): UiRow => {
    const permission = findPermission(key);
    const roles = removed ? rolesUsingPermission(key) : [];
    return {
      id: key,
      icon,
      title: permission ? local(permission.name) : <UiTag>{key}</UiTag>,
      meta: (
        <>
          {permission && <UiTag>{key}</UiTag>}
          {removed && roles.length > 0 && <span>{t('services.diff.usedBy', { count: roles.length })}</span>}
        </>
      ),
      end: !permission && !removed ? <UiBadge tone={UiTone.Info}>{t('services.diff.notLive')}</UiBadge> : undefined,
    };
  };

  return (
    <UiSection
      card
      icon={IconName.Layers}
      title={t('services.detail', { service: service.id })}
      actions={version && <UiButton variant={UiButtonVariant.Ghost} icon={IconName.Eye} onClick={() => setManifestOpen(true)}>{t('services.viewManifest')}</UiButton>}
    >
      <UiKeyValue
        items={[
          { id: 'domain', label: t('services.filter.domain'), value: t(DOMAIN_LABEL[service.domain]) },
          { id: 'uat', label: t('services.col.uat'), value: <span dir="ltr">{service.uat}</span> },
          { id: 'production', label: t('services.col.production'), value: service.production ? <span dir="ltr">{service.production}</span> : t('services.none') },
          { id: 'status', label: t('services.col.status'), value: <UiBadge tone={SERVICE_STATUS[service.status].tone}>{t(SERVICE_STATUS[service.status].label)}</UiBadge> },
          { id: 'last', label: t('services.col.lastRegistration'), value: formatDateTime(service.lastRegistration) },
        ]}
      />

      {service.versions.length > 0 && version && (
        <UiSection title={t('services.versions')} level={UiHeadingLevel.H3}>
          <div className="svc-reg__version">
            <UiDropdown
              label={t('services.version')}
              value={version.version}
              onChange={setVersionId}
              options={service.versions.map((v) => ({ value: v.version, label: `${v.version} · ${t(REGISTRATION_RESULT[v.result].label)}` }))}
            />
          </div>
          <UiKeyValue
            items={[
              { id: 'registered', label: t('services.registeredAt'), value: formatDateTime(version.registeredAt) },
              { id: 'promoted', label: t('services.promotedAt'), value: version.promotedAt ? formatDateTime(version.promotedAt) : t('services.notPromotedYet') },
              { id: 'hash', label: t('services.hash'), value: <UiTag>{version.hash}</UiTag> },
              { id: 'result', label: t('services.result'), value: <UiBadge tone={REGISTRATION_RESULT[version.result].tone}>{t(REGISTRATION_RESULT[version.result].label)}</UiBadge> },
            ]}
          />

          {version.result === RegistrationResult.Blocked && (
            <UiInlineAlert tone={UiTone.Warning}>
              <p>{t('services.blockedText', { version: version.version, serving: serving?.version ?? t('services.none') })}</p>
              {version.blockedRoles.length > 0 && (
                <p className="u-cluster">
                  {t('services.blockedRoles')}{' '}
                  {version.blockedRoles.map((id) => {
                    const role = roles.find((r) => r.id === id);
                    return <Link key={id} to={routeTo(RoutePath.Role, { id })}>{role ? local(role.name) : id}</Link>;
                  })}
                </p>
              )}
              <p>{t('services.blockedClears')}</p>
            </UiInlineAlert>
          )}
          {version.result === RegistrationResult.Accepted && !version.promotedAt && <UiInlineAlert>{t('services.notPromotedText')}</UiInlineAlert>}

          <div className="svc-reg__diff">
            <UiSection title={t('services.diff.added', { count: version.added.length })} level={UiHeadingLevel.H3}>
              {version.added.length === 0 ? <UiEmptyState icon={IconName.Check} text={t('services.diff.none')} /> : <UiRowList rows={version.added.map((k) => permissionRow(k, IconName.Plus, false))} />}
            </UiSection>
            <UiSection title={t('services.diff.removed', { count: version.removed.length })} level={UiHeadingLevel.H3}>
              {version.removed.length === 0 ? <UiEmptyState icon={IconName.Check} text={t('services.diff.none')} /> : <UiRowList rows={version.removed.map((k) => permissionRow(k, IconName.Minus, true))} />}
            </UiSection>
          </div>
        </UiSection>
      )}

      <UiSection title={t('services.resources')} level={UiHeadingLevel.H3}>
        <UiRowList
          rows={service.resources.map((key) => {
            const resource = findResource(key);
            const count = permissions.filter((p) => p.resource === key).length;
            return {
              id: key,
              icon: IconName.Grid,
              title: resource ? local(resource.name) : key,
              to: routeTo(RoutePath.Resource, { key }),
              meta: <><UiTag>{key}</UiTag> {t('services.count', { count })}</>,
              end: resource?.owned ? <UiBadge tone={UiTone.Info}>{t('services.owned')}</UiBadge> : undefined,
            };
          })}
        />
      </UiSection>

      {version && (
        <RegistrationManifestDialog
          open={manifestOpen}
          onClose={() => setManifestOpen(false)}
          title={t('services.manifest.title', { service: service.id })}
          subtitle={t('services.manifest.subtitle', { version: version.version })}
          value={buildServiceManifest(service, version, resources, permissions, data.conflicts)}
        />
      )}
    </UiSection>
  );
}
