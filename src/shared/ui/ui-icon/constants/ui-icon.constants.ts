import { IconName } from '../enums/icon-name.enum';

/** The one sprite file every icon comes from (built by scripts/build-icons.cjs). */
export const ICON_SPRITE_URL = `${import.meta.env.BASE_URL}icons.svg`;

/** Icons that point along the reading direction and turn round in Arabic. */
export const DIRECTIONAL_ICONS: ReadonlySet<IconName> = new Set([IconName.ArrowEnd, IconName.ArrowStart, IconName.ChevronEnd, IconName.ChevronStart, IconName.Logout]);
