import { describe, expect, it } from "vitest";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import { HOME_LANES } from "../data/homeLayout.data";
import { resolveHomeCards } from "../data/resolveHomeCards";
import { buildHomeGuides } from "./buildHomeGuide";
import { HOME_GUIDES } from "./homeGuide.data";
import {
  buildHomeCardDocument,
  buildHomeFullDocument,
} from "./homeGuideDocument";

const CARD_IDS = HOME_LANES.flatMap((l) => l.cards.map((c) => c.id)).sort();
const t = (key: string, fallback?: string) => fallback ?? key;

const build = (isAdmin = false, can = () => true) =>
  buildHomeGuides({
    sections: V2_SHELL_SECTIONS,
    cards: resolveHomeCards(V2_SHELL_SECTIONS, {
      isAdmin,
      isImpersonating: false,
      can,
    }),
    locale: "vi",
    isAdmin,
    t,
  });

const find = (id: string, isAdmin = false) =>
  build(isAdmin).find((guide) => guide.id === id)!;

describe("hướng dẫn trang chủ ERP", () => {
  it.each(["vi", "en"] as const)("%s: đủ mọi thẻ, không thừa", (locale) => {
    expect(Object.keys(HOME_GUIDES[locale]).sort()).toEqual(CARD_IDS);
  });

  it.each(CARD_IDS)("%s: VI và EN cùng số bước, lưu ý", (id) => {
    const vi = HOME_GUIDES.vi[id];
    const en = HOME_GUIDES.en[id];
    expect(vi.purpose && en.purpose).toBeTruthy();
    expect(vi.steps.length).toBeGreaterThan(1);
    expect(en.steps).toHaveLength(vi.steps.length);
    expect(en.notes).toHaveLength(vi.notes.length);
    expect(en.adminNotes?.length).toBe(vi.adminNotes?.length);
  });

  it("bước trước, bước sau và luồng lấy từ mũi tên", () => {
    const guide = find("erp-sales-orders");
    expect(guide.previous.map((link) => link.id)).toEqual(["erp-customers"]);
    expect(guide.next.map((link) => link.id)).toEqual([
      "erp-inventory-vouchers",
      "erp-invoices",
    ]);
    expect(guide.flows.map((flow) => flow.letter)).toEqual(["A"]);
    expect(find("loans").flows).toEqual([]);
  });

  it("lưu ý của bản v2 chỉ hiện với admin", () => {
    const extra = HOME_GUIDES.vi["cases-garage"].adminNotes![0];
    expect(find("cases-garage").notes).not.toContain(extra);
    expect(find("cases-garage", true).notes).toContain(extra);
  });

  it("thẻ bị khóa vẫn có hướng dẫn", () => {
    expect(build(false, () => false)).toHaveLength(CARD_IDS.length);
  });

  it("tài liệu đầy đủ gồm các luồng và mọi thẻ", () => {
    const doc = buildHomeFullDocument(build(), t);
    expect(doc.sections).toHaveLength(1 + HOME_LANES.length);
    expect(doc.sections[0].blocks).toHaveLength(5);
    const items = doc.sections
      .slice(1)
      .flatMap((s) => s.blocks)
      .flatMap((b) => (b.type === "steps" ? b.items : []));
    expect(items).toHaveLength(CARD_IDS.length);
  });

  it("tài liệu một thẻ bỏ mục trống và không có mục lục", () => {
    const ids = (id: string) =>
      buildHomeCardDocument(find(id), t).sections.map((s) => s.id);
    expect(ids("loans")).toEqual(["purpose", "steps", "notes"]);
    expect(ids("purchasing")).toEqual([
      "purpose",
      "steps",
      "notes",
      "related",
      "flows",
    ]);
    expect(buildHomeCardDocument(find("loans"), t).tocTitle).toBe("");
  });
});
