const DEFAULT_SITE_URL = "https://polygest.vercel.app";

function resolveSiteUrl(value: string | undefined): string {
  const candidate = value?.trim() || DEFAULT_SITE_URL;

  let parsed: URL;

  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error("NEXT_PUBLIC_APP_URL doit être une URL valide.");
  }

  const localHost =
    parsed.hostname === "localhost" ||
    parsed.hostname === "127.0.0.1";

  if (parsed.protocol !== "https:" && !localHost) {
    throw new Error("NEXT_PUBLIC_APP_URL doit utiliser HTTPS.");
  }

  if (
    parsed.username ||
    parsed.password ||
    parsed.pathname !== "/" ||
    parsed.search ||
    parsed.hash
  ) {
    throw new Error("NEXT_PUBLIC_APP_URL doit contenir uniquement une origine.");
  }

  return parsed.origin;
}

export const SITE_NAME = "PolyGest";

export const SITE_URL = resolveSiteUrl(
  process.env.NEXT_PUBLIC_APP_URL,
);

export function absoluteSiteUrl(path: string): string {
  return new URL(path, `${SITE_URL}/`).toString();
}