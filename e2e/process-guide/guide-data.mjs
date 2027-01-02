// Đọc dữ liệu lưu đồ và chữ thật của từng nút. Chạy bằng bun vì cần import TypeScript có alias.
// In ra JSON: { flows, labels, missing }; `missing` là khóa i18n không còn trong từ điển.
import { Glob } from "bun";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../..");
const [group = "accounting"] = process.argv.slice(2);
const GROUPS = { accounting: async () => (await import("@/v2/modules/home/data/guides/accounting")).ACCOUNTING_GUIDES };

const files = await Array.fromAsync(new Glob("src/v2/**/*.locale.ts").scan(ROOT));
await Promise.all(files.map((file) => import(resolve(ROOT, file))));
const { lookupV2ModuleKey, v2En, v2Vi, walkV2Dictionary } = await import("@/v2/shared/locales");
const [invoiceVi, invoiceEn, debtVi, debtEn] = await Promise.all([
  import("@/core/locale/accounting/erpInvoices/vi"), import("@/core/locale/accounting/erpInvoices/en"),
  import("@/core/locale/accounting/debts/vi"), import("@/core/locale/accounting/debts/en"),
]);
const V1 = {
  invoices: { vi: invoiceVi.erpInvoicesVi, en: invoiceEn.erpInvoicesEn },
  debts: { vi: debtVi.debtsVi, en: debtEn.debtsEn },
};

const read = (key, locale) => {
  const [namespace, path] = key.split(":");
  if (path) return walkV2Dictionary(V1[namespace]?.[locale], path.split("."));
  return walkV2Dictionary(locale === "en" ? v2En : v2Vi, key.split(".")) ?? lookupV2ModuleKey(locale, key);
};

const flows = await GROUPS[group]();
const keys = new Set(flows.flatMap((flow) => Object.values(flow.steps).flatMap((step) => Object.values(step.labels))));
const labels = {}, missing = [];
for (const key of [...keys].sort()) {
  const vi = read(key, "vi"), en = read(key, "en");
  if (typeof vi === "string" && typeof en === "string") labels[key] = { vi, en };
  else missing.push(key);
}
console.log(JSON.stringify({ flows: flows.map(({ id, steps, text }) => ({ id, steps, title: text.vi.title, names: Object.fromEntries(Object.keys(steps).map((k) => [k, text.vi.nodes[k].title])) })), labels, missing }));
