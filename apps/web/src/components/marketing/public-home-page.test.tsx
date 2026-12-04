import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AuthShell } from "@/components/auth/auth-shell";
import { PublicHomePage } from "./public-home-page";

function renderHome(locale: "fr" | "en") {
  return renderToStaticMarkup(<PublicHomePage locale={locale} />);
}

function renderAuth(locale: "fr" | "en") {
  const homeLabel = locale === "fr" ? "Accueil PolyGest" : "PolyGest home";
  const languageLabel = locale === "fr" ? "Choisir la langue" : "Choose language";

  return renderToStaticMarkup(
    <AuthShell
      title="Create an account"
      description="Set up your workspace."
      footer={null}
      locale={locale}
      route="/register"
      copy={{ homeLabel, languageLabel }}
    >
      <p>Form</p>
    </AuthShell>,
  );
}

describe("public marketing availability copy", () => {
  it("states in French that trials and online subscriptions are not available", () => {
    const html = renderHome("fr");

    expect(html).toContain(
      "L’essai gratuit et les abonnements en ligne ne sont pas encore disponibles.",
    );
    expect(html).toContain("Les tarifs et les modalités ne sont pas publiés");
    expect(html).toContain("ni paiement, ni calcul fiscal, ni écriture comptable");
  });

  it("states in English that trials and online subscriptions are not available", () => {
    const html = renderHome("en");

    expect(html).toContain("Free trials and online subscriptions are not available yet.");
    expect(html).toContain("Pricing and terms have not been published");
    expect(html).toContain("does not make a payment, calculate tax, or create an accounting entry");
  });
});

describe("auth shell brand navigation", () => {
  it("links the French logo to the French homepage", () => {
    expect(renderAuth("fr")).toMatch(/<a aria-label="Accueil PolyGest"[^>]*href="\/"/);
  });

  it("links the English logo to the English homepage", () => {
    expect(renderAuth("en")).toMatch(/<a aria-label="PolyGest home"[^>]*href="\/en"/);
  });
});
