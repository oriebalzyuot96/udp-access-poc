import type { ReactNode } from 'react';
import type { FlowLook } from '../enums/flow-look.enum';

export interface FlowFrameProps {
  look: FlowLook;
  /** The browser tab title. */
  title: string;
  /** Where the back link goes, and its text. */
  back: { to: string; label: string };
  /** What the help drawer explains on this sign-in page. */
  help?: ReactNode;
  children: ReactNode;
}
