import { useSvgId } from "./useSvgId";
import type { PhotoVariant } from "@/lib/examples";

/** [cx, cy, r, colour] for each out-of-focus light. */
const CITY_LIGHTS: ReadonlyArray<readonly [number, number, number, string]> = [
  [18, 30, 7, "#f6836b"],
  [70, 22, 9, "#e9c47f"],
  [44, 46, 5, "#ff8fa8"],
  [84, 58, 6, "#f6836b"],
  [26, 70, 8, "#e9c47f"],
  [58, 76, 4, "#fff"],
];

/**
 * Illustrated stand-in "photographs" for mock content. Real gifts render the
 * sender's uploaded photo instead (Phase 5).
 */
export function PhotoScene({ variant, className }: { variant: PhotoVariant; className?: string }) {
  const uid = useSvgId();
  const sky = `ps-sky-${uid}`;
  const vignette = `ps-vig-${uid}`;

  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <defs>
        {variant === "sunset" ? (
          <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7a4168" />
            <stop offset="0.45" stopColor="#ec6a50" />
            <stop offset="0.8" stopColor="#ffc58f" />
          </linearGradient>
        ) : variant === "beach" ? (
          <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8fc7dc" />
            <stop offset="0.6" stopColor="#fde2c6" />
          </linearGradient>
        ) : (
          <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1c1430" />
            <stop offset="1" stopColor="#5f2f53" />
          </linearGradient>
        )}
        <radialGradient id={vignette} r="0.75">
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#1c0a18" stopOpacity="0.35" />
        </radialGradient>
      </defs>

      <rect width="100" height="100" fill={`url(#${sky})`} />

      {variant === "sunset" ? (
        <>
          <circle cx="62" cy="56" r="15" fill="#ffe2a8" opacity="0.9" />
          <path d="M0 66 Q25 54 50 62 T100 58 V100 H0Z" fill="#a0466a" />
          <path d="M0 76 Q30 64 60 74 T100 70 V100 H0Z" fill="#5f2f53" />
          {/* Two figures on the hill */}
          <g fill="#2a1025">
            <circle cx="40" cy="61.5" r="2.4" />
            <path d="M37.6 64.5h4.8l.8 9h-6.4z" />
            <circle cx="47" cy="60.5" r="2.2" />
            <path d="M44.8 63.2h4.4l1.2 10.3h-6.6z" />
            <path d="M42.2 66.5 45 66" stroke="#2a1025" strokeWidth="1" />
          </g>
          <path d="M0 86 Q40 76 100 84 V100 H0Z" fill="#391832" />
        </>
      ) : variant === "beach" ? (
        <>
          <circle cx="74" cy="30" r="9" fill="#fff4dc" />
          <path d="M0 56 H100 V72 H0Z" fill="#4f9fb8" />
          <path d="M0 60 Q12 58 25 60 T50 60 T75 60 T100 60" fill="none" stroke="#bfe3ee" strokeWidth="1.2" />
          <path d="M0 66 Q12 64 25 66 T50 66 T75 66 T100 66" fill="none" stroke="#bfe3ee" strokeWidth="1" opacity="0.7" />
          <path d="M0 70 Q40 64 100 72 V100 H0Z" fill="#f3d7a8" />
          <g fill="#3b2a2a">
            <circle cx="36" cy="66" r="2.6" />
            <path d="M33.5 69h5l1 13h-7z" />
            <circle cx="50" cy="65.5" r="2.6" />
            <path d="M47.5 68.5h5l1 13.5h-7z" />
            <path d="M38.5 71.5 47.5 71" stroke="#3b2a2a" strokeWidth="1.2" />
          </g>
        </>
      ) : (
        <>
          {CITY_LIGHTS.map(([cx, cy, r, fill]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={fill} opacity="0.55" />
          ))}
        </>
      )}

      <rect width="100" height="100" fill={`url(#${vignette})`} />
    </svg>
  );
}
