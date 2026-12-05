import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/locale";

const ASIDE_ITEMS = ["clients", "quotes", "expenses", "team"] as const;

/**
 * Colonne de présentation des écrans d'authentification (affichée à partir de
 * 1024 px). Elle ne promet que ce que l'application fait aujourd'hui.
 */
export async function AuthAside({ locale }: { locale: Locale }) {
  const aside = await getTranslations({ locale, namespace: "Auth.Aside" });

  return (
    <div>
      <h2
        id="auth-aside-title"
        className="max-w-[17ch] text-[2rem] font-bold leading-[1.15] tracking-tight text-encre"
      >
        {aside("title")}
      </h2>
      <p className="mt-4 max-w-[38ch] text-base leading-7 text-encre-douce">{aside("intro")}</p>

      <p className="mt-10 text-sm font-semibold text-encre">{aside("listTitle")}</p>
      <ul className="mt-3 border-b border-trait">
        {ASIDE_ITEMS.map((item) => (
          <li key={item} className="border-t border-trait py-3.5">
            <p className="font-titre text-base font-semibold text-encre">{aside(`${item}Label`)}</p>
            <p className="mt-0.5 text-sm leading-6 text-encre-douce">{aside(`${item}Text`)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
