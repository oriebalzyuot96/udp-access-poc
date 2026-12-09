import type { OtpChannel } from '../../../core/http/enums/otp-channel.enum';
import type { OtpChannelOption } from './otp-channel-option.interface';

export interface OtpChannelChoiceProps {
  channels: OtpChannelOption[];
  value: OtpChannel | null;
  onChange: (channel: OtpChannel) => void;
}
