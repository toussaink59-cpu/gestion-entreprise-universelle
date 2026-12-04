import { ImageResponse } from "next/og";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
} as const;

export function createOgImage(locale: "fr" | "en") {
  const english = locale === "en";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "68px 76px",
          background: "linear-gradient(135deg, #071735 0%, #0f2a6b 65%, #101d3d 100%)",
          color: "#ffffff",
          fontFamily: "Arial",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: 16,
              background: "#ff7200",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 34,
              fontWeight: 900,
              color: "#071735",
            }}
          >
            P
          </div>
          <div style={{ fontSize: 42, fontWeight: 800 }}>PolyGest</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              fontSize: 65,
              lineHeight: 1.12,
              fontWeight: 800,
              maxWidth: 980,
            }}
          >
            {english
              ? "Manage your businesses in one workspace."
              : "Gérez vos entreprises dans un seul espace."}
          </div>
          <div style={{ fontSize: 27, color: "#d9e2f0" }}>
            {english
              ? "Customers · Suppliers · Quotes · Projects · Teams"
              : "Clients · Fournisseurs · Devis · Projets · Équipes"}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 22,
          }}
        >
          <span style={{ color: "#c7d2e3" }}>
            {english ? "Business management platform" : "Plateforme de gestion"}
          </span>
          <span style={{ color: "#ff9a4d", fontWeight: 700 }}>
            PolyGest
          </span>
        </div>
      </div>
    ),
    OG_IMAGE_SIZE
  );
}
