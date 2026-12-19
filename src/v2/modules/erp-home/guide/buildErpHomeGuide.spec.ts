import { describe, expect, it } from "vitest";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import { ERP_HOME_LANES } from "../data/erpHomeLayout.data";
import { resolveErpHomeCards } from "../data/resolveErpHomeCards";
import { buildErpHomeGuides } from "./buildErpHomeGuide";
import { ERP_HOME_GUIDES } from "./erpHomeGuide.data";
import {
  buildErpHomeCardDocument,
  buildErpHomeFullDocument,
} from "./erpHomeGuideDocument";

const CARD_IDS = ERP_HOME_LANES.flatMap((l) => l.cards.map((c) => c.id)).sort();
const t = (key: string, fallback?: string) => fallback ?? key;

const build = (isAdmin = false, can = () => true) =>
  buildErpHomeGuides({
    sections: V2_SHELL_SECTIONS,
    cards: resolveErpHomeCards(V2_SHELL_SECTIONS, {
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
    expect(Object.keys(ERP_HOME_GUIDES[locale]).sort()).toEqual(CARD_IDS);
  });

  it.each(CARD_IDS)("%s: VI và EN cùng số bước, lưu ý", (id) => {
    const vi = ERP_HOME_GUIDES.vi[id];
    const en = ERP_HOME_GUIDES.en[id];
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
    const extra = ERP_HOME_GUIDES.vi["garage-cases"].adminNotes![0];
    expect(find("garage-cases").notes).not.toContain(extra);
    expect(find("garage-cases", true).notes).toContain(extra);
  });

  it("thẻ bị khóa vẫn có hướng dẫn", () => {
    expect(build(false, () => false)).toHaveLength(CARD_IDS.length);
  });

  it("tài liệu đầy đủ gồm các luồng và mọi thẻ", () => {
    const doc = buildErpHomeFullDocument(build(), t);
    expect(doc.sections).toHaveLength(1 + ERP_HOME_LANES.length);
    expect(doc.sections[0].blocks).toHaveLength(5);
    const items = doc.sections
      .slice(1)
      .flatMap((s) => s.blocks)
      .flatMap((b) => (b.type === "steps" ? b.items : []));
    expect(items).toHaveLength(CARD_IDS.length);
  });

  it("tài liệu một thẻ bỏ mục trống và không có mục lục", () => {
    const ids = (id: string) =>
      buildErpHomeCardDocument(find(id), t).sections.map((s) => s.id);
    expect(ids("loans")).toEqual(["purpose", "steps", "notes"]);
    expect(ids("purchasing")).toEqual([
      "purpose",
      "steps",
      "notes",
      "related",
      "flows",
    ]);
    expect(buildErpHomeCardDocument(find("loans"), t).tocTitle).toBe("");
  });
});
