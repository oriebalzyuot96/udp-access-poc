import type { PhoneScreen } from '../enums/phone-screen.enum';
import type { PhoneTexts } from './phone-texts.interface';

export interface UaePassPhoneProps {
  /** The name UAE PASS shows on the phone. */
  personName: string;
  screen: PhoneScreen;
  seconds: number;
  /** The numbers offered for matching; one is shown in the browser. */
  choices: number[];
  onPick: (choice: number) => void;
  onAllow: () => void;
  onDecline: () => void;
  /** Another app on the same phone (for example the DGE authenticator); UAE PASS when missing. */
  texts?: PhoneTexts;
}
