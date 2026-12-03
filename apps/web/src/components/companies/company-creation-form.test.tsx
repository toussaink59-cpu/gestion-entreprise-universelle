import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CompanyCreationForm } from "./company-creation-form";

const LABELS = {
  legalName: "Raison sociale",
  legalPlaceholder: "Ex. Société",
  tradeName: "Nom commercial",
  optional: "(facultatif)",
  tradePlaceholder: "Ex. Enseigne",
  activitiesTitle: "Domaines d activité",
  activitiesDescription: "Selectionne au moins une activite.",
  btp: "BTP",
  commerce: "Commerce",
  projects: "Projets",
};

function render(showActivities: boolean) {
  return renderToStaticMarkup(
    <CompanyCreationForm
      action={() => undefined}
      submitLabel="Créer"
      labels={LABELS}
      showActivities={showActivities}
    />,
  );
}

describe("CompanyCreationForm", () => {
  it("does not ask for activities while they cannot be saved", () => {
    const html = render(false);

    expect(html).not.toContain('name="activity_codes"');
    expect(html).not.toContain("<fieldset");
    expect(html).not.toContain(LABELS.activitiesTitle);
    expect(html).not.toContain(LABELS.activitiesDescription);
    expect(html).toContain('name="legal_name"');
    expect(html).toContain('name="trade_name"');
    expect(html).toContain('name="locale"');
  });

  it("asks for the three activities once they can be saved", () => {
    const html = render(true);

    expect(html.match(/name="activity_codes"/g)).toHaveLength(3);
    for (const value of ["btp", "commerce", "projects"]) {
      expect(html).toContain(`value="${value}"`);
    }
    expect(html).toContain(LABELS.activitiesTitle);
  });
});
