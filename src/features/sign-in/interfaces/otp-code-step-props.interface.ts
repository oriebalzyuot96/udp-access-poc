export interface OtpCodeStepProps {
  /** Masked e-mail or mobile the code went to. */
  destination: string;
  /** Shown as a simulation hint. */
  simulatedCode: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  busy: boolean;
  onResend: () => void;
  onOtherChannel?: () => void;
}
