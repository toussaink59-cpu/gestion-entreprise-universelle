/**
 * Liseré signature PolyGest : une frise de losanges de 6 px, un seul emplacement
 * par écran, jamais en fond de page. Motif géométrique original (grand et petit
 * losange en alternance), purement décoratif.
 */
export function LisereMotif({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={["block h-1.5 w-full", className].join(" ")}
      preserveAspectRatio="none"
    >
      <defs>
        <pattern id="lisere-losanges" width="24" height="6" patternUnits="userSpaceOnUse">
          <path d="M6 0 L11 3 L6 6 L1 3 Z" fill="var(--laterite)" />
          <path d="M18 1.5 L21 3 L18 4.5 L15 3 Z" fill="var(--encre-douce)" fillOpacity="0.55" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#lisere-losanges)" />
    </svg>
  );
}
