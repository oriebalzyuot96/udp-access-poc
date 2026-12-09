import type { UiAvatarSize } from '../enums/ui-avatar-size.enum';

export interface UiAvatarProps {
  name: string;
  /** Picture path under public/ (avatars/memo_20.png). Without it, or if it fails, the first letter shows. */
  src?: string;
  size?: UiAvatarSize;
}
