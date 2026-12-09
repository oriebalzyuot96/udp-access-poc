import { useState } from 'react';
import { cx } from '../../utils/cx.util';
import '../styles/ui-avatar.scss';
import { UiAvatarSize } from '../enums/ui-avatar-size.enum';
import type { UiAvatarProps } from '../interfaces/ui-avatar-props.interface';

/** A profile picture (Memoji-style, as in mashroo3hub), or the first letter of the name. Decorative: the name is always written next to it. */
export function UiAvatar({ name, src, size = UiAvatarSize.Md }: UiAvatarProps) {
  const [failed, setFailed] = useState(false);
  const picture = src && !failed ? `${import.meta.env.BASE_URL}${src}` : null;
  return (
    <span className={cx('ui-avatar', `ui-avatar--${size}`, picture && 'ui-avatar--picture')} aria-hidden="true">
      {picture ? <img src={picture} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} /> : name.trim().slice(0, 1)}
    </span>
  );
}
