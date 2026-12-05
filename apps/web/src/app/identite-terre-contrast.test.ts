import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Garde-fou : les contrastes de l'identité « terre et papier » sont calculés
// à partir de globals.css. Une modification de couleur qui casse le seuil
// WCAG 2.2 AA (4,5:1 pour le texte, 3:1 pour les composants) fait échouer ce test.
const css = readFileSync(join(__dirname, "globals.css"), "utf8");

function token(name: string): string {
  const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!match) throw new Error(`Jeton --${name} introuvable dans globals.css`);
  return match[1];
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((index) => {
    const value = parseInt(hex.slice(index, index + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe("identité terre et papier : contrastes", () => {
  const texte = ["encre", "encre-douce", "laterite", "laterite-fonce", "savane", "ocre", "indigo", "alerte"];

  it.each(texte)("le texte %s atteint 4,5:1 sur papier et sur surface", (name) => {
    expect(contrast(token(name), token("papier"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token(name), token("surface"))).toBeGreaterThanOrEqual(4.5);
  });

  it("le texte du bouton principal (surface sur latérite) atteint 4,5:1", () => {
    expect(contrast(token("surface"), token("laterite"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token("surface"), token("laterite-fonce"))).toBeGreaterThanOrEqual(4.5);
  });

  it("la bordure des champs (--contour) atteint 3:1 sur surface", () => {
    expect(contrast(token("contour"), token("surface"))).toBeGreaterThanOrEqual(3);
  });

  it("--trait reste réservé au décor : il n'est pas utilisé comme bordure de champ", () => {
    expect(contrast(token("trait"), token("surface"))).toBeLessThan(3);
    const styles = readFileSync(join(__dirname, "../components/auth/auth-styles.ts"), "utf8");
    const fieldLine = styles.split("\n").find((line) => line.includes("AUTH_FIELD_CLASS =")) ?? "";
    const fieldClass = styles.slice(styles.indexOf("AUTH_FIELD_CLASS"), styles.indexOf("AUTH_HINT_CLASS"));
    expect(fieldLine).toBeDefined();
    expect(fieldClass).toContain("border-contour");
    expect(fieldClass).not.toContain("border-trait");
  });
});
