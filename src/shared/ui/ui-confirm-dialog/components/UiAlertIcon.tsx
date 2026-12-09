import type { ReactNode } from 'react';
import { UiSwalVariant } from '../enums/ui-swal-variant.enum';
import '../styles/ui-swal-icon.scss';
import type { UiAlertIconProps } from '../interfaces/ui-alert-icon-props.interface';

const SPARKS = [0, 1, 2, 3, 4, 5];

const GLYPH: Record<UiSwalVariant, ReactNode> = {
  [UiSwalVariant.Danger]: (
    <>
      <g className="swal-ico__lid">
        <path className="swal-ico__stroke" d="M13 15h22" pathLength={100} />
        <path className="swal-ico__stroke" d="M20 15v-2.5a1.5 1.5 0 0 1 1.5-1.5h5a1.5 1.5 0 0 1 1.5 1.5V15" pathLength={100} />
      </g>
      <g className="swal-ico__can">
        <path className="swal-ico__stroke" d="M15.5 19l1.4 15.2a2.5 2.5 0 0 0 2.5 2.3h9.2a2.5 2.5 0 0 0 2.5-2.3L32.5 19" pathLength={100} />
        <path className="swal-ico__stroke swal-ico__stroke--late" d="M21 23.5v8M27 23.5v8" pathLength={100} />
      </g>
    </>
  ),
  [UiSwalVariant.Warning]: (
    <g className="swal-ico__glyph">
      <path className="swal-ico__stroke" d="M24 12v15" pathLength={100} />
      <circle className="swal-ico__dot" cx="24" cy="35" r="2.6" />
    </g>
  ),
  [UiSwalVariant.Info]: (
    <g className="swal-ico__glyph">
      <path className="swal-ico__stroke" d="M24 22v13" pathLength={100} />
      <g className="swal-ico__hop">
        <circle className="swal-ico__dot" cx="24" cy="14" r="2.8" />
      </g>
    </g>
  ),
  [UiSwalVariant.Confirm]: (
    <g className="swal-ico__glyph">
      <path className="swal-ico__stroke" d="M18.75 19.1a5.25 5.25 0 1 1 7.65 4.65c-1.65.9-2.4 1.95-2.4 3.75v1" pathLength={100} />
      <circle className="swal-ico__dot" cx="24" cy="34.6" r="2.6" />
    </g>
  ),
  [UiSwalVariant.Logout]: (
    <g className="swal-ico__glyph">
      <path className="swal-ico__stroke" d="M22 12.5h-6a2.5 2.5 0 0 0-2.5 2.5v18a2.5 2.5 0 0 0 2.5 2.5h6" pathLength={100} />
      <g className="swal-ico__hop"><path className="swal-ico__stroke swal-ico__stroke--late" d="M24.5 24h11.5M31 18.5l5.5 5.5-5.5 5.5" pathLength={100} /></g>
    </g>
  ),
  [UiSwalVariant.Reject]: (
    <g className="swal-ico__glyph">
      <path className="swal-ico__stroke" d="M16.5 16.5l15 15M31.5 16.5l-15 15" pathLength={100} />
    </g>
  ),
  [UiSwalVariant.Success]: (
    <g className="swal-ico__glyph">
      <path className="swal-ico__stroke" d="M14.5 25l6.5 6.5 12.5-14" pathLength={100} />
      <path className="swal-ico__shine" d="M14.5 25l6.5 6.5 12.5-14" pathLength={100} />
    </g>
  ),
};

/**
 * The picture on top of a confirmation: a glow, a ring that draws itself, a disc that flips in with the
 * glyph drawn stroke by stroke, and a few sparks. With loop it plays again every few seconds.
 */
export function UiAlertIcon({ variant, loop = true }: UiAlertIconProps) {
  const sparks = variant !== UiSwalVariant.Danger && variant !== UiSwalVariant.Reject;
  return (
    <span className={`swal-ico${loop ? ' swal-ico--loop' : ''}`} data-variant={variant} aria-hidden="true">
      <span className="swal-ico__halo" />
      <span className="swal-ico__ripple" />
      <svg className="swal-ico__frame" viewBox="0 0 100 100" fill="none">
        <circle className="swal-ico__track" cx="50" cy="50" r="48" pathLength={100} />
      </svg>
      <span className="swal-ico__disc">
        <svg className="swal-ico__svg" viewBox="0 0 48 48" fill="none">
          {GLYPH[variant]}
        </svg>
      </span>
      {sparks && (
        <span className="swal-ico__sparks">
          {SPARKS.map((k) => (
            <i key={k} style={{ '--k': k } as React.CSSProperties} />
          ))}
        </span>
      )}
    </span>
  );
}
