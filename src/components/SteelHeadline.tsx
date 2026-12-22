import type { CSSProperties } from 'react';

interface SteelHeadlineProps {
  lines: readonly string[];
  fontSize?: string;
  fontSizePx?: number;
  staircase?: boolean;
  className?: string;
}

/**
 * Section 7.1: Four identical text layers stacked (cast, extrude, rim, face).
 * Only the face layer is a real h1; the lower three are aria-hidden.
 * Removes font-normal so .font-display-steel weight 320 is preserved.
 */
export function SteelHeadline({
  lines,
  fontSize,
  fontSizePx,
  staircase = false,
  className = '',
}: SteelHeadlineProps) {
  const sharedStyle: CSSProperties = {
    fontSize: fontSize ?? (fontSizePx !== undefined ? `${fontSizePx}px` : '96px'),
    lineHeight: 0.82,
    letterSpacing: '-0.04em',
  };

  const renderLines = () =>
    lines.map((line, i) => (
      <span
        key={line + i}
        className="block whitespace-nowrap"
        style={staircase ? { paddingLeft: `${i * 0.5}em` } : undefined}
      >
        {line}
      </span>
    ));

  return (
    <div
      className={`relative select-none uppercase font-display-steel ${className}`}
      style={sharedStyle}
    >
      <div aria-hidden="true" className="steel-cast pointer-events-none absolute inset-0">
        {renderLines()}
      </div>
      <div aria-hidden="true" className="steel-extrude pointer-events-none absolute inset-0">
        {renderLines()}
      </div>
      <div aria-hidden="true" className="steel-rim pointer-events-none absolute inset-0">
        {renderLines()}
      </div>
      <h1 className="steel-face relative m-0 font-[inherit]">
        {renderLines()}
      </h1>
    </div>
  );
}
