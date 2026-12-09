import type { OtpChannel } from '../../../core/http/enums/otp-channel.enum';

/** The answer of POST /api/legacy/otp/send. simulatedCode exists only because this is a simulation. */
export interface OtpSent {
  sent: boolean;
  channel: OtpChannel;
  destination: string;
  simulatedCode: string;
}
