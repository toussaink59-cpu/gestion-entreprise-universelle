// Identité « terre et papier » : jetons définis dans globals.css, appliqués
// à l'intérieur d'un conteneur `identite-terre` (voir AuthShell).
// Le focus visible (anneau indigo de 2 px) est défini globalement pour ce conteneur.

export const AUTH_FIELD_LABEL_CLASS = "block text-sm font-semibold text-encre";

// Bordure --contour : 4,35:1 sur la surface (seuil WCAG non textuel : 3:1).
export const AUTH_FIELD_CLASS =
  "mt-1.5 block min-h-12 w-full rounded-[5px] border border-contour bg-surface px-3.5 py-2.5 text-base text-encre placeholder:text-encre-douce placeholder:opacity-75 aria-[invalid=true]:border-alerte aria-[invalid=true]:border-2";

export const AUTH_HINT_CLASS = "mt-2 text-sm leading-5 text-encre-douce";

export const AUTH_LINK_CLASS =
  "font-semibold text-laterite underline decoration-1 underline-offset-4 hover:text-laterite-fonce";

// Les avis portent une icône (voir .avis dans globals.css) : l'état n'est jamais
// transmis par la couleur seule.
export const AUTH_ERROR_CLASS = "avis avis-erreur";

export const AUTH_STATUS_CLASS = "avis avis-info";

export const AUTH_PRIMARY_ACTION_CLASS =
  "inline-flex min-h-12 w-full items-center justify-center rounded-[5px] bg-laterite px-5 py-3 text-base font-semibold text-surface transition-colors hover:bg-laterite-fonce motion-reduce:transition-none disabled:cursor-wait disabled:opacity-70";
