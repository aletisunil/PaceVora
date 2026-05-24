interface BookIconProps {
  size?: number;
  className?: string;
}

export function BookIcon({ size = 18, className }: BookIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={22}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M256 150 C 224 118, 156 100, 82 108 C 70 109, 62 118, 62 130 L 62 370 C 62 382, 71 390, 83 388 C 154 380, 220 392, 256 420" />
      <path d="M256 150 C 288 118, 356 100, 430 108 C 442 109, 450 118, 450 130 L 450 370 C 450 382, 441 390, 429 388 C 358 380, 292 392, 256 420" />
      <path d="M256 150 L 256 420" />
      <path d="M62 130 C 50 130, 40 140, 40 152 L 40 432 C 40 446, 52 456, 66 452 C 130 440, 210 442, 248 470 C 253 473, 259 473, 264 470 C 302 442, 382 440, 446 452 C 460 456, 472 446, 472 432 L 472 152 C 472 140, 462 130, 450 130" />
      <path d="M104 178 C 144 170, 196 178, 228 200" strokeWidth={16} />
      <path d="M104 230 C 144 222, 196 230, 228 252" strokeWidth={16} />
      <path d="M104 282 C 144 274, 196 282, 228 304" strokeWidth={16} />
      <path d="M104 334 C 144 326, 196 334, 228 356" strokeWidth={16} />
      <path d="M284 200 C 316 178, 368 170, 408 178" strokeWidth={16} />
      <path d="M284 252 C 316 230, 368 222, 408 230" strokeWidth={16} />
      <path d="M284 304 C 316 282, 368 274, 408 282" strokeWidth={16} />
      <path d="M284 356 C 316 334, 368 326, 408 334" strokeWidth={16} />
    </svg>
  );
}
