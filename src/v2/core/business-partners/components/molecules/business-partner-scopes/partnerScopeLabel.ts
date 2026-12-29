import { PARTNER_SCOPE_GROUPS } from "../../../domain/entities/businessPartner";

type Translate = (key: string, fallback?: string) => string;

const FALLBACK: Record<string, string> = {
  GARAGE: "Garage",
  VINFAST: "VinFast",
};

export const partnerScopeLabel = (t: Translate, groupKey: string) =>
  t(`v2.partners.scopes.${groupKey}`, FALLBACK[groupKey] ?? groupKey);

export const partnerScopeOptions = (t: Translate) =>
  PARTNER_SCOPE_GROUPS.map((value) => ({
    value,
    label: partnerScopeLabel(t, value),
  }));
