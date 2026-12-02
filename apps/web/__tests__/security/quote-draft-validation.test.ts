import { describe, expect, it } from "vitest";
import { parseQuoteDraftForm } from "../../src/lib/security/quote-draft-validation";

const COMPANY_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const CUSTOMER_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const QUOTE_ID = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";

function makeForm(overrides: Record<string, string> = {}): FormData {
  const form = new FormData();

  form.set("company_id", COMPANY_ID);
  form.set("customer_id", CUSTOMER_ID);
  form.set("quote_id", "");
  form.set("issue_date", "2026-11-04");
  form.set("valid_until", "2026-12-04");
  form.set("subject", "Maintenance préventive");
  form.set("terms", "Paiement selon conditions convenues.");
  form.set("notes", "");

  form.set(
    "lines_json",
    JSON.stringify([
      {
        description: "Intervention technique",
        quantity: "2",
        unit_label: "jour",
        unit_price: "12500",
        discount_type: "percentage",
        discount_value: "10",
      },
    ]),
  );

  for (const [key, value] of Object.entries(overrides)) {
    form.set(key, value);
  }

  return form;
}

function makeLineForm(
  overrides: Record<string, unknown> = {},
): FormData {
  return makeForm({
    lines_json: JSON.stringify([
      {
        description: "Intervention technique",
        quantity: "2",
        unit_label: "jour",
        unit_price: "12500",
        discount_type: "percentage",
        discount_value: "10",
        ...overrides,
      },
    ]),
  });
}

describe("parseQuoteDraftForm", () => {
  it("normalise les décimales françaises et conserve uniquement les champs autorisés", () => {
    const form = makeForm({
      lines_json: JSON.stringify([
        {
          description: "  Intervention  ",
          quantity: "1,5",
          unit_label: "heure",
          unit_price: "2500,75",
          discount_type: "none",
          discount_value: "999",
          tax_rate: "18",
          tax_label: "TVA",
        },
      ]),
    });

    const result = parseQuoteDraftForm(form);

    expect(result.ok).toBe(true);

    if (!result.ok) return;

    expect(result.data.lines[0]).toEqual({
      description: "Intervention",
      quantity: "1.5",
      unit_label: "heure",
      unit_price: "2500.75",
      discount_type: "none",
      discount_value: "0",
    });

    expect(result.data.lines[0]).not.toHaveProperty("tax_rate");
    expect(result.data.lines[0]).not.toHaveProperty("tax_label");
  });

  it("accepte un identifiant de brouillon valide pour la modification", () => {
    const result = parseQuoteDraftForm(makeForm({ quote_id: QUOTE_ID }));

    expect(result.ok).toBe(true);

    if (result.ok) {
      expect(result.data.quoteId).toBe(QUOTE_ID);
    }
  });

  it("refuse un contexte d'entreprise ou de client invalide", () => {
    expect(
      parseQuoteDraftForm(makeForm({ company_id: "not-a-uuid" })),
    ).toMatchObject({ ok: false, reason: "context" });

    expect(
      parseQuoteDraftForm(makeForm({ customer_id: "not-a-uuid" })),
    ).toMatchObject({ ok: false, reason: "context" });
  });

  it("refuse des dates invalides ou une date de validité antérieure", () => {
    expect(
      parseQuoteDraftForm(makeForm({ issue_date: "2026-02-30" })),
    ).toMatchObject({ ok: false, reason: "fields" });

    expect(
      parseQuoteDraftForm(
        makeForm({
          issue_date: "2026-11-05",
          valid_until: "2026-11-04",
        }),
      ),
    ).toMatchObject({ ok: false, reason: "fields" });
  });

  it("refuse une quantité nulle, négative ou une précision supérieure à quatre décimales", () => {
    const zero = makeLineForm({ quantity: "0" });
    const negative = makeLineForm({ quantity: "-1" });
    const precision = makeLineForm({ quantity: "1.00001" });

    expect(parseQuoteDraftForm(zero)).toMatchObject({
      ok: false,
      reason: "lines",
    });

    expect(parseQuoteDraftForm(negative)).toMatchObject({
      ok: false,
      reason: "lines",
    });

    expect(parseQuoteDraftForm(precision)).toMatchObject({
      ok: false,
      reason: "lines",
    });
  });

  it("refuse les remises en pourcentage supérieures à 100", () => {
    const form = makeLineForm({
      discount_type: "percentage",
      discount_value: "100.01",
    });

    expect(parseQuoteDraftForm(form)).toMatchObject({
      ok: false,
      reason: "lines",
    });
  });

  it("refuse une liste vide ou plus de 100 lignes", () => {
    expect(
      parseQuoteDraftForm(makeForm({ lines_json: "[]" })),
    ).toMatchObject({ ok: false, reason: "lines" });

    const many = Array.from({ length: 101 }, () => ({
      description: "Ligne",
      quantity: "1",
      unit_label: "unité",
      unit_price: "10",
      discount_type: "none",
      discount_value: "0",
    }));

    expect(
      parseQuoteDraftForm(makeForm({ lines_json: JSON.stringify(many) })),
    ).toMatchObject({ ok: false, reason: "lines" });
  });

  it("refuse un type de remise inconnu et les champs texte trop longs", () => {
    const invalidDiscount = makeLineForm({
      discount_type: "arbitrary",
      discount_value: "0",
    });

    expect(parseQuoteDraftForm(invalidDiscount)).toMatchObject({
      ok: false,
      reason: "lines",
    });

    expect(
      parseQuoteDraftForm(makeForm({ subject: "x".repeat(201) })),
    ).toMatchObject({ ok: false, reason: "fields" });
  });

  // Vérifications complémentaires des valeurs numériques.

  const invalidNumericCases: Array<[string, Record<string, unknown>]> = [
    ["quantité NaN", { quantity: "NaN" }],
    ["quantité infinie", { quantity: "Infinity" }],
    ["quantité négative", { quantity: "-1" }],
    ["quantité en notation scientifique", { quantity: "1e3" }],
    [
      "quantité dépassant la limite entière",
      { quantity: "123456789012345" },
    ],

    ["prix unitaire négatif", { unit_price: "-1" }],
    ["prix unitaire NaN", { unit_price: "NaN" }],
    ["prix unitaire infini", { unit_price: "Infinity" }],
    ["prix unitaire en notation scientifique", { unit_price: "1e3" }],
    ["prix avec cinq décimales", { unit_price: "1.00001" }],
    [
      "prix dépassant la limite entière",
      { unit_price: "12345678901234567" },
    ],

    ["remise négative", { discount_value: "-1" }],
    ["remise NaN", { discount_value: "NaN" }],
    ["remise infinie", { discount_value: "Infinity" }],
    ["remise avec cinq décimales", { discount_value: "1.00001" }],
  ];

  it.each(invalidNumericCases)(
    "refuse %s",
    (_label, line) => {
      expect(parseQuoteDraftForm(makeLineForm(line))).toMatchObject({
        ok: false,
        reason: "lines",
      });
    },
  );

  it("refuse les valeurs numériques qui ne sont pas fournies sous forme de chaînes", () => {
    const form = makeLineForm({
      quantity: 2,
      unit_price: 12500,
      discount_value: 10,
    });

    expect(parseQuoteDraftForm(form)).toMatchObject({
      ok: false,
      reason: "lines",
    });
  });

  // Vérifications complémentaires des limites de longueur et du JSON.

  it("accepte les longueurs maximales autorisées", () => {
    const form = makeForm({
      subject: "s".repeat(200),
      terms: "t".repeat(5000),
      notes: "n".repeat(5000),
      lines_json: JSON.stringify([
        {
          description: "d".repeat(500),
          quantity: "1",
          unit_label: "u".repeat(40),
          unit_price: "0",
          discount_type: "none",
          discount_value: "0",
        },
      ]),
    });

    expect(parseQuoteDraftForm(form).ok).toBe(true);
  });

  it("refuse une description dépassant 500 caractères", () => {
    expect(
      parseQuoteDraftForm(
        makeLineForm({
          description: "d".repeat(501),
        }),
      ),
    ).toMatchObject({ ok: false, reason: "lines" });
  });

  it("refuse une unité dépassant 40 caractères", () => {
    expect(
      parseQuoteDraftForm(
        makeLineForm({
          unit_label: "u".repeat(41),
        }),
      ),
    ).toMatchObject({ ok: false, reason: "lines" });
  });

  it("refuse des conditions dépassant 5000 caractères", () => {
    expect(
      parseQuoteDraftForm(
        makeForm({
          terms: "t".repeat(5001),
        }),
      ),
    ).toMatchObject({ ok: false, reason: "fields" });
  });

  it("refuse des notes dépassant 5000 caractères", () => {
    expect(
      parseQuoteDraftForm(
        makeForm({
          notes: "n".repeat(5001),
        }),
      ),
    ).toMatchObject({ ok: false, reason: "fields" });
  });

  it("refuse un JSON de lignes mal formé", () => {
    expect(
      parseQuoteDraftForm(
        makeForm({
          lines_json: "{",
        }),
      ),
    ).toMatchObject({ ok: false, reason: "lines" });
  });

  it("refuse un JSON dépassant 150000 caractères", () => {
    expect(
      parseQuoteDraftForm(
        makeForm({
          lines_json: " ".repeat(150001),
        }),
      ),
    ).toMatchObject({ ok: false, reason: "lines" });
  });
});