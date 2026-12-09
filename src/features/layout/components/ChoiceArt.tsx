import type { ChoiceArtProps } from '../interfaces/choice-art-props.interface';
import { ChoiceArtKind } from '../enums/choice-art-kind.enum';

/** A miniature of a theme, dark surface or contrast mode, drawn in that mode's own colours. */
export function ChoiceArt({ kind, value }: ChoiceArtProps) {
  if (kind === ChoiceArtKind.Contrast) return <span className={`contrast-art contrast-art--${value}`}>Aa</span>;
  return (
    <span className={`theme-art theme-art--${kind}-${value}`}>
      <i className="theme-art__bar" />
      <i className="theme-art__side" />
      <i className="theme-art__card">
        <b />
        <b />
      </i>
    </span>
  );
}
