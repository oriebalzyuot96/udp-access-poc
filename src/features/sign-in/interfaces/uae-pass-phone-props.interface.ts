import type { PhoneScreen } from '../enums/phone-screen.enum';

export interface UaePassPhoneProps {
  /** The name UAE PASS shows on the phone. */
  personName: string;
  screen: PhoneScreen;
  seconds: number;
  onApprove: () => void;
  onAllow: () => void;
  onDecline: () => void;
}
