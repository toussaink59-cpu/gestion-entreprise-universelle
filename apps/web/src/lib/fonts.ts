import localFont from "next/font/local";

/**
 * Polices de l'identité « terre et papier », auto-hébergées (licence SIL OFL 1.1,
 * voir src/app/fonts/LICENSE-*.txt). Elles ne sont appliquées que dans les
 * écrans migrés, via la classe `identite-terre` (voir globals.css).
 *
 * Auto-hébergement : aucun appel à un service tiers au chargement des pages,
 * ce qui limite le poids et les échecs sur les connexions lentes. Sous-ensemble
 * latin seul (accents français inclus), environ 68 Ko pour les deux fichiers.
 */
export const policeTitre = localFont({
  src: "../app/fonts/bricolage-grotesque-latin-wght-normal.woff2",
  variable: "--font-titre",
  weight: "200 800",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

export const policeTexte = localFont({
  src: "../app/fonts/public-sans-latin-wght-normal.woff2",
  variable: "--font-texte",
  weight: "100 900",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

/** Classes à poser sur le conteneur d'un écran migré vers l'identité terre et papier. */
export const IDENTITE_TERRE_CLASSES = [
  "identite-terre",
  policeTitre.variable,
  policeTexte.variable,
].join(" ");
