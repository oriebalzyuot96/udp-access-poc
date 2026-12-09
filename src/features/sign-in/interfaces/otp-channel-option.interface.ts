import type { OtpChannel } from '../../../core/http/enums/otp-channel.enum';

/** A place a one-time code can go, masked as the server sends it. */
export interface OtpChannelOption {
  channel: OtpChannel;
  destination: string;
}
