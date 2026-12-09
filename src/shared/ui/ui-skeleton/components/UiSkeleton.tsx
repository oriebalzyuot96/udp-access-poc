import '../styles/ui-skeleton.scss';
import type { UiPageSkeletonProps } from '../interfaces/ui-page-skeleton-props.interface';

/** A placeholder in the shape of a page while its code loads. */
export function UiPageSkeleton({ label, cards = 3 }: UiPageSkeletonProps) {
  return (
    <div className="ui-skeleton" role="status" aria-live="polite" aria-busy="true">
      <span className="u-visually-hidden">{label}</span>
      <span className="ui-skeleton__line ui-skeleton__line--title" aria-hidden="true" />
      <span className="ui-skeleton__line" aria-hidden="true" />
      <div className="ui-skeleton__grid" aria-hidden="true">
        {Array.from({ length: cards }, (_, i) => <span key={i} className="ui-skeleton__card" />)}
      </div>
    </div>
  );
}
