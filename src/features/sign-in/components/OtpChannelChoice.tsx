import { OtpChannel } from '../../../core/http/enums/otp-channel.enum';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiChoiceCards, UiIcon } from '../../../shared/ui';
import type { OtpChannelChoiceProps } from '../interfaces/otp-channel-choice-props.interface';

/** E-mail or SMS: where the one-time code goes, with the masked address or number (FR-LOC-03, FR-LOC-04). */
export function OtpChannelChoice({ channels, value, onChange }: OtpChannelChoiceProps) {
  const { t } = useI18n();
  return (
    <UiChoiceCards<OtpChannel>
      label={t('account.otp.channel')}
      columns={2}
      value={value}
      onChange={onChange}
      options={channels.map((c) => ({
        value: c.channel,
        label: t(c.channel === OtpChannel.Email ? 'account.otp.email' : 'account.otp.sms'),
        hint: c.destination,
        art: <UiIcon name={c.channel === OtpChannel.Email ? IconName.Mail : IconName.Phone} />,
      }))}
    />
  );
}
