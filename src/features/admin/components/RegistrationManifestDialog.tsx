import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { UiCode, UiDialog, UiDialogPlacement, UiInlineAlert } from '../../../shared/ui';
import type { RegistrationManifestDialogProps } from '../interfaces/registration-manifest-dialog-props.interface';

/** A registered manifest, read-only (SRS-SS-AUTHZ B.3): it comes from the build, never from an admin. */
export function RegistrationManifestDialog({ open, title, subtitle, value, onClose }: RegistrationManifestDialogProps) {
  const { t } = useI18n();
  return (
    <UiDialog open={open} onClose={onClose} title={title} subtitle={subtitle} placement={UiDialogPlacement.End}>
      <UiInlineAlert>{t('services.manifest.note')}</UiInlineAlert>
      <UiCode label={title} value={value} maxRows={28} />
    </UiDialog>
  );
}
