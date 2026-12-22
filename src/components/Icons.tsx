import { useId } from 'react';

/**
 * Section 7.2: Only four icons exist (12x12 viewBox), plus text arrows ↑ ← →.
 */
export function EnvelopeIcon({ className = '' }: { className?: string }) {
  const gradId = useId();
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="6" y1="2" x2="6" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f4f3f7" />
          <stop offset="28%" stopColor="#dad9de" />
          <stop offset="56%" stopColor="#919097" />
          <stop offset="78%" stopColor="#c4c3ca" />
          <stop offset="100%" stopColor="#9a9a9c" />
        </linearGradient>
      </defs>
      <path
        d="M1.5 3.1C1.5 2.55 1.95 2.1 2.5 2.1H9.5C10.05 2.1 10.5 2.55 10.5 3.1V3.35L6 6.15L1.5 3.35Z"
        fill={`url(#${gradId})`}
      />
      <path
        d="M1.5 4.35V8.9C1.5 9.45 1.95 9.9 2.5 9.9H9.5C10.05 9.9 10.5 9.45 10.5 8.9V4.35L6.26 7C6.1 7.1 5.9 7.1 5.74 7Z"
        fill={`url(#${gradId})`}
      />
    </svg>
  );
}

export function ArrowRightIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M2.25 6H9.75M9.75 6L6.5 2.75M9.75 6L6.5 9.25"
        stroke="#f4f4f5"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChevronDownIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      width="10"
      height="10"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M2.5 4.5L6 8L9.5 4.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Section 1: Thin single-colour script signature, aspect about 218:74, using currentColor.
 * Custom monoline calligraphic path reading "Brasa".
 */
export function SignatureMark({ height = 36 }: { height?: number }) {
  const width = Math.round((height * 218) / 74);
  return (
    <svg
      viewBox="0 0 218 74"
      width={width}
      height={height}
      fill="none"
      aria-hidden="true"
      className="block shrink-0"
    >
      <path
        d="M20 58 C27 36, 36 16, 44 10 C49 7, 57 10, 56 19 C55 28, 43 33, 33 34 C46 33, 58 37, 56 47 C54 57, 36 60, 26 55 C23 53, 25 50, 31 49"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M62 49 C69 44, 73 35, 76 31 C77 35, 79 38, 84 36 C86 39, 82 48, 87 51 C91 53, 97 48, 102 41"
        stroke="currentColor"
        strokeWidth="1.95"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M122 36 C113 31, 101 38, 101 47 C101 54, 111 54, 119 46 C122 42, 123 38, 123 36 C121 43, 120 51, 125 52 C131 53, 138 45, 144 37"
        stroke="currentColor"
        strokeWidth="1.95"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M158 33 C149 32, 143 37, 146 41 C149 45, 160 44, 159 50 C158 56, 144 57, 138 51"
        stroke="currentColor"
        strokeWidth="1.95"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M188 36 C179 31, 166 38, 166 47 C166 54, 177 54, 185 46 C188 42, 189 38, 189 36 C187 43, 186 50, 192 51 C198 52, 206 45, 211 39"
        stroke="currentColor"
        strokeWidth="1.95"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 64 C74 60, 136 58, 208 61"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  );
}
