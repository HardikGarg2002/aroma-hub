/**
 * Instagram mark in its brand colours: a white glyph on the gradient tile.
 * Sized by the parent via className (set width and height).
 */
export function InstagramIcon({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-[28%] ${className}`}
      style={{
        background:
          "radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285aeb 90%)",
      }}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-[66%] w-[66%]"
        fill="none"
        stroke="#fff"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
        <circle cx="12" cy="12" r="4.5" />
        <circle cx="17.6" cy="6.4" r="1.1" fill="#fff" stroke="none" />
      </svg>
    </span>
  );
}
