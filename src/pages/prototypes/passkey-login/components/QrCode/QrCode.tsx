import styles from './QrCode.module.scss';

/**
 * STAND-IN QR code: a static, deterministic pattern with the three finder
 * squares. It does not encode anything. Production follows the shipped MFA
 * setup page: a server-generated PNG (`mfa/setup/setup.tsx`), with real alt
 * text instead of the shipped "qr code image". No Compass component exists
 * for a QR code; MFA already uses an image, so no compass-design request.
 */
const SIZE = 25;

function isFinder(x: number, y: number) {
  const inBox = (ox: number, oy: number) =>
    x >= ox && x < ox + 7 && y >= oy && y < oy + 7;
  return inBox(0, 0) || inBox(SIZE - 7, 0) || inBox(0, SIZE - 7);
}

function finderOn(x: number, y: number) {
  const local = (ox: number, oy: number) => {
    const lx = x - ox;
    const ly = y - oy;
    const ring = lx === 0 || lx === 6 || ly === 0 || ly === 6;
    const core = lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4;
    return ring || core;
  };
  if (x < 7 && y < 7) return local(0, 0);
  if (x >= SIZE - 7 && y < 7) return local(SIZE - 7, 0);
  return local(0, SIZE - 7);
}

// Deterministic pseudo-random modules so the image is stable across renders.
function moduleOn(x: number, y: number) {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n) > 0.52;
}

const CELLS: { x: number; y: number }[] = [];
for (let y = 0; y < SIZE; y += 1) {
  for (let x = 0; x < SIZE; x += 1) {
    const on = isFinder(x, y)
      ? finderOn(x, y)
      : (x === 7 || y === 7 || x === SIZE - 8 || y === SIZE - 8) &&
          isFinderGap(x, y)
        ? false
        : moduleOn(x, y);
    if (on) CELLS.push({ x, y });
  }
}

function isFinderGap(x: number, y: number) {
  return (
    (x <= 7 && y <= 7) || (x >= SIZE - 8 && y <= 7) || (x <= 7 && y >= SIZE - 8)
  );
}

export interface QrCodeProps {
  /** Describes where the code goes, for screen readers. */
  alt: string;
  className?: string;
}

export default function QrCode({ alt, className }: QrCodeProps) {
  return (
    <svg
      className={[styles['qr-code'], className].filter(Boolean).join(' ')}
      viewBox={`-2 -2 ${SIZE + 4} ${SIZE + 4}`}
      role="img"
      aria-label={alt}
      shapeRendering="crispEdges"
    >
      <rect
        x={-2}
        y={-2}
        width={SIZE + 4}
        height={SIZE + 4}
        className={styles['qr-code__bg']}
      />
      {CELLS.map(({ x, y }) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={1}
          height={1}
          className={styles['qr-code__module']}
        />
      ))}
    </svg>
  );
}
