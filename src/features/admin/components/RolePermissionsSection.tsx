import { useState } from 'react';
import { SENSITIVITY_LABEL, SENSITIVITY_TONE } from '../../../core/authz/constants/labels.constants';
import { Domain } from '../../../core/data/enums/domain.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import {
  IconName,
  UiBadge,
  UiButton,
  UiButtonSize,
  UiButtonVariant,
  UiConfirmDialog,
  UiConfirmTone,
  UiDropdown,
  UiInlineAlert,
  UiInput,
  UiRowList,
  UiSection,
  UiTag,
  UiTone,
} from '../../../shared/ui';
import type { RolePermissionLine } from '../interfaces/role-permission-line.interface';
import type { RolePermissionsSectionProps } from '../interfaces/role-permissions-section-props.interface';

/** What the role expands to, with shared reads marked; direct permissions with a reason; removal with a warning. */
export function RolePermissionsSection({ role, analysis, editable, onRemove, onAddDirect }: RolePermissionsSectionProps) {
  const { t, local } = useI18n();
  const { data } = useAccessStore();
  const [removing, setRemoving] = useState<RolePermissionLine | null>(null);
  const [pick, setPick] = useState('');
  const [reason, setReason] = useState('');
  const [tried, setTried] = useState(false);
  const sep = t('common.listSeparator');

  // Only registered permissions: own domain and platform, plus other domains' reads (shared). A platform role may hold any.
  const candidates = data.permissions.filter((p) => {
    if (analysis.keys.includes(p.key)) return false;
    const domain = p.key.split(':')[0];
    return role.domain === Domain.Platform || domain === role.domain || domain === Domain.Platform || p.action === 'read' || p.action.startsWith('read-');
  });

  const add = (): void => {
    setTried(true);
    if (!pick || !reason.trim()) return;
    onAddDirect(pick, reason.trim());
    setPick('');
    setReason('');
    setTried(false);
  };

  const remove = (line: RolePermissionLine): void => {
    if (line.tasks.length) setRemoving(line);
    else onRemove(line.key);
  };

  return (
    <UiSection title={t('builder.result', { count: analysis.keys.length })} lead={t('builder.result.lead')} icon={IconName.Key} card live>
      {analysis.lines.length === 0 ? (
        <p className="u-muted">{t('builder.resultEmpty')}</p>
      ) : (
        <UiRowList
          label={t('builder.result', { count: analysis.keys.length })}
          rows={analysis.lines.map((line) => ({
            id: line.key,
            title: (
              <>
                {line.permission ? local(line.permission.name) : line.key} <UiTag>{line.key}</UiTag>
              </>
            ),
            meta: line.direct
              ? t('builder.perm.direct', { reason: line.reason ? local(line.reason) : t('builder.perm.noReason') })
              : t('builder.perm.fromTasks', { tasks: line.tasks.map((x) => local(x.name)).join(sep) }),
            end: (
              <>
                {line.permission && <UiBadge tone={SENSITIVITY_TONE[line.permission.sensitivity]}>{t(SENSITIVITY_LABEL[line.permission.sensitivity])}</UiBadge>}
                {line.shared && <UiBadge tone={UiTone.Info}>{t('builder.perm.shared')}</UiBadge>}
                {line.foreign && <UiBadge tone={UiTone.Danger}>{t('builder.perm.foreign')}</UiBadge>}
                {editable && (
                  <UiButton size={UiButtonSize.Sm} variant={UiButtonVariant.Ghost} icon={IconName.Minus} onClick={() => remove(line)}>
                    {t('builder.perm.remove')}
                  </UiButton>
                )}
              </>
            ),
          }))}
        />
      )}

      {editable && (
        <fieldset className="u-stack">
          <legend>{t('builder.direct')}</legend>
          <p className="u-muted">{t('builder.direct.lead')}</p>
          <UiDropdown
            label={t('builder.direct.permission')}
            emptyLabel={t('builder.direct.choose')}
            value={pick}
            onChange={setPick}
            options={candidates.map((p) => ({ value: p.key, label: `${local(p.name)} · ${p.key}` }))}
          />
          {tried && !pick && <UiInlineAlert tone={UiTone.Danger} live>{t('builder.direct.pickError')}</UiInlineAlert>}
          <UiInput label={t('builder.direct.reason')} value={reason} onChange={setReason} required error={tried && !reason.trim() ? t('builder.direct.reasonError') : null} />
          <div className="u-cluster">
            <UiButton variant={UiButtonVariant.Secondary} icon={IconName.Plus} onClick={add}>{t('builder.direct.add')}</UiButton>
          </div>
        </fieldset>
      )}

      <UiConfirmDialog
        open={removing !== null}
        title={t('builder.remove.title')}
        message={removing ? t('builder.remove.text', { tasks: removing.tasks.map((x) => local(x.name)).join(sep) }) : ''}
        confirmLabel={t('builder.remove.confirm')}
        cancelLabel={t('common.cancel')}
        confirmIcon={IconName.Minus}
        tone={UiConfirmTone.Warning}
        onConfirm={() => {
          if (removing) onRemove(removing.key);
          setRemoving(null);
        }}
        onCancel={() => setRemoving(null)}
      >
        {removing && <UiTag>{removing.key}</UiTag>}
      </UiConfirmDialog>
    </UiSection>
  );
}
