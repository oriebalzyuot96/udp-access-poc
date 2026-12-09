import type { OtpChannelOption } from './otp-channel-option.interface';

/** The answer of POST /api/legacy/sign-in when the password is right: the one-time code comes next. */
export interface PasswordCheckResult {
  otp_required: boolean;
  channels: OtpChannelOption[];
  checked_against: string;
}
