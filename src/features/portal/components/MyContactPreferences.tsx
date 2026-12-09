import { useState } from 'react';
import { Language } from '../../../core/appearance/enums/language.enum';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import type { Person } from '../../../core/data/interfaces/person.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiButton, UiDropdown, UiInput, UiInputType, UiSection, UiTone, useToast } from '../../../shared/ui';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE = /^\+?[0-9 ]{9,15}$/;

/**
 * UM-FR-004 / UM-FR-005 / UC-12: the items the user maintains alone, with no administrator: contact details used for
 * notifications and language preference (FRS 11.2). Identity items come from UAE PASS and are not edited here.
 */
export function MyContactPreferences({ person }: { person: Person }) {
  const { t, lang, setLang } = useI18n();
  const { dispatch } = useAccessStore();
  const { notify } = useToast();
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [errors, setErrors] = useState<{ email?: string; mobile?: string }>({});

  const save = (): void => {
    const next = {
      email: email && !EMAIL.test(email) ? t('myData.contact.emailError') : undefined,
      mobile: mobile && !MOBILE.test(mobile) ? t('myData.contact.mobileError') : undefined,
    };
    setErrors(next);
    if (next.email || next.mobile) return;
    dispatch({ type: StoreAction.Audit, event: { at: new Date().toISOString(), kind: AuditKind.ProfileChanged, actorId: person.id, subject: 'contact', detail: [email && 'email', mobile && 'mobile'].filter(Boolean).join(', ') || 'none' } });
    notify(t('myData.contact.saved'), UiTone.Success);
  };

  return (
    <UiSection title={t('myData.contact.title')} icon={IconName.Edit} lead={t('myData.contact.lead')} card>
      <div className="u-cluster">
        <UiInput label={t('myData.contact.email')} type={UiInputType.Email} inputMode="email" autoComplete="email" dir="ltr" placeholder="name@example.com" value={email} onChange={setEmail} error={errors.email} />
        <UiInput label={t('myData.contact.mobile')} type={UiInputType.Tel} inputMode="tel" autoComplete="tel" dir="ltr" placeholder="+971 50 000 0000" value={mobile} onChange={setMobile} error={errors.mobile} />
        <UiDropdown label={t('myData.contact.language')} value={lang} onChange={(v) => setLang(v as Language)} options={[{ value: Language.Arabic, label: 'العربية' }, { value: Language.English, label: 'English' }]} />
      </div>
      <div className="u-cluster">
        <UiButton icon={IconName.Check} onClick={save}>{t('myData.contact.save')}</UiButton>
      </div>
    </UiSection>
  );
}
