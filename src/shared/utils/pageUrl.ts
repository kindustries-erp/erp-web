import { PageKey } from "@/shared/types";
import {
  ErpUrlQueryParam,
  GarageCashflowTabKey,
  GarageDebtsTabKey,
} from "@/shared/constants/urlParams";

/** URL chuẩn của module khoản vay, thống nhất với API `api/v2/loans-tool`. */
export const LOANS_TOOL_PATH = "/loans-tool";
/** URL public chuẩn của công cụ khoản vay khi chưa đăng nhập. */
export const PUBLIC_LOANS_TOOL_PATH = "/public/loans-tool";

export const ALL_PAGE_KEYS: PageKey[] = [
  "dashboard",
  "opex",
  "loans",
  "cashflow",
  "purchasing",
  "erp-inventory-stock",
  "erp-inventory-tracking",
  "erp-inventory-tracking-parts",
  "erp-inventory-tracking-lot",
  "erp-inventory-tracking-custom",
  "erp-inventory-vouchers",
  "mfg-items",
  "mfg-purchase-orders",
  "mfg-vehicles",
  "erp-bom",
  "erp-inventory-items",
  "erp-inventory-uom",
  "erp-inventory-item-types",
  "erp-suppliers",
  "erp-customers",
  "users-management",
  "erp-activity-logs",
  "permission",
  "erp-permissions-core",
  "inventory-dashboard",
  "invoice-dashboard",
  "erp-invoices",
  "erp-invoices-draft",
  "invoice-debts",
  "bank-statement",
  "cash-statement",
  "journal-entry",
  "settings-accounts",
  "email-inbox",
  "settings-bank",
  "settings-cash-fund",
  "settings-branch",
  "erp-production",
  "erp-finished-goods",
  "erp-sales-orders",
  "sales-report-dashboard",
  "erp-goods-issues",
  "employees-management",
  "sys-tags",
  "file-attachments",
  "garage-dashboard",
  "garage-cases",
  "garage-workshop-progress",
  "garage-stock-vouchers",
  "garage-stock-balances",
  "garage-procurement",
  "garage-opex",
  "garage-customers",
  "garage-partners",
  "garage-debts",
  "garage-cashflow",
  "after-sales",
  "purchasing-report-dashboard",
  "vinfast-parts",
  "vinfast-parts-dashboard",
  "vinfast-parts-oto",
  "vinfast-parts-xemay",
  "vinfast-parts-stock",
  "vinfast-parts-oto-stock",
  "vinfast-parts-xemay-stock",
  "custom-fields",
  "customers-v2",
  "suppliers-v2",
  "invoices-v2",
  "audit-logs-v2",
  "admin-dashboard-v2",
  "garage-cases-v2",
  "garage-opex-v2",
  "garage-cashflow-v2",
  "vehicle-check-settings",
  "garage-customer-profiles",
];

/** Đường dẫn công nợ garage (v2) cũ, nay gộp vào trang Thu chi và Công nợ. */
export const LEGACY_GARAGE_DEBTS_PATH = "/garage-debts-v2";

/**
 * URL mới của đường dẫn công nợ cũ: sang `/garage-cashflow-v2`, giữ mọi tham số khác (groupBy, bộ lọc bảng);
 * tab `receivable`, `payable` giữ nguyên, tab khác (kể cả `overview` cũ) về `debts-overview`.
 */
export function garageDebtsV2RedirectUrl(search: string): string {
  const params = new URLSearchParams(search);
  const tab = params.get(ErpUrlQueryParam.TAB);
  params.set(
    ErpUrlQueryParam.TAB,
    tab === "receivable" || tab === "payable" ? tab : "debts-overview",
  );
  return `/garage-cashflow-v2?${params.toString()}`;
}

/** Tab hợp lệ của Hoạt động garage (v2); tab lạ (kể cả `dashboard` cũ) về `overview`. */
const GARAGE_CASES_V2_TABS = ["overview", "receptions", "cases", "workshop"];

const LEGACY_SLUGS: Record<string, PageKey> = {
  // Công nợ garage (v2) đã gộp vào trang Thu chi và Công nợ (tab Tổng quan công nợ, Phải thu, Phải trả)
  "garage-debts-v2": "garage-cashflow-v2",
  // Alias tiện ích cho các module V2
  "erp-customers-v2": "customers-v2",
  "erp-suppliers-v2": "suppliers-v2",
  "erp-invoices-v2": "invoices-v2",
  "erp-activity-logs-v2": "audit-logs-v2",
  "admin-audit-logs": "audit-logs-v2",
  // URL cũ của trang người dùng V1, đã thay bằng module V2 users-management
  "erp-users": "users-management",
  // URL cũ của trang nhân viên V1, đã thay bằng module V2 employees-management
  "erp-employees": "employees-management",
  // URL cũ của trang tài liệu V1, đã thay bằng module V2 file-attachments
  attachments: "file-attachments",
  // slug module V2 (trước đây /v2/file-attachments) cũng về URL chính
  "file-attachments-management": "file-attachments",
  "cashflow-dashboard": "cashflow",
  "mua-hang": "purchasing",
  kho: "erp-inventory-stock",
  "email-hop-thu": "email-inbox",
  "erp-invoice": "erp-invoices",
  "erp-invoices-in": "erp-invoices",
  "erp-invoices-out": "erp-invoices",
  "erp-invoices-draft": "erp-invoices",
  "invoice-dashboard": "erp-invoices",
  "garage-dashboard": "garage-cases",
  "garage-goods-receipts": "garage-stock-vouchers",
  "garage-customers": "garage-debts",
  "garage-partners": "garage-debts",
  journal: "journal-entry",
  "nhat-ky-chung": "journal-entry",
  "general-journal": "journal-entry",
  "chart-of-accounts": "settings-accounts",
  "settings-custom-fields": "custom-fields",
  "module-config": "custom-fields",
  "erp-permissions-core": "permission",
  permission: "permission",
  permissions: "permission",
};

export interface PageUrlParsedState {
  page: PageKey;
  tab?: string;
  instanceIndex: 1 | 2;
  view?: string;
  drawerId?: string;
  drawerMode?: "view" | "edit";
  filters: Record<string, string>;
  columnFilters: Record<string, string[]>;
  columnSearch: Record<string, string>;
  pageNumber?: number;
  pageSize?: number;
  sorts: string[];
}

import { escapeParamToken, unescapeParamToken } from "./urlParamHelper";

export function encodeStateParam(obj: unknown): string {
  if (!obj) return "";
  try {
    // 1. Array (e.g. sorts: ['-date', 'name'])
    if (Array.isArray(obj)) {
      if (obj.length === 0) return "";
      return obj.map((item) => escapeParamToken(String(item))).join(",");
    }

    // 2. Object (e.g. columnFilters: { status: ['A', 'B'] } or columnSearch: { name: 'vin' })
    if (typeof obj === "object" && obj !== null) {
      const entries = Object.entries(obj as Record<string, unknown>).filter(
        ([, v]) => {
          if (v === undefined || v === null || v === "") return false;
          if (Array.isArray(v) && v.length === 0) return false;
          return true;
        },
      );

      if (entries.length === 0) return "";

      const segments: string[] = [];
      for (const [key, val] of entries) {
        const escapedKey = escapeParamToken(key);
        if (Array.isArray(val)) {
          const escapedValues = val
            .map((item) => escapeParamToken(String(item)))
            .join(",");
          segments.push(`${escapedKey}:[${escapedValues}]`);
        } else {
          segments.push(`${escapedKey}:${escapeParamToken(String(val))}`);
        }
      }
      return segments.join("|");
    }

    return String(obj);
  } catch {
    return "";
  }
}

export function decodeStateParam<T = unknown>(str: string): T | null {
  if (!str) return null;
  const trimmed = str.trim();
  if (!trimmed) return null;

  try {
    // 1. Base64 legacy payload (starts with ey...)
    if (
      trimmed.startsWith("ey") &&
      typeof window !== "undefined" &&
      typeof window.atob === "function"
    ) {
      try {
        const json = decodeURIComponent(escape(window.atob(trimmed)));
        return JSON.parse(json) as T;
      } catch {
        // Fall through
      }
    }

    // 2. Standard JSON payload (starts with { or [)
    if (
      (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
      (trimmed.startsWith("[") && trimmed.endsWith("]"))
    ) {
      try {
        return JSON.parse(trimmed) as T;
      } catch {
        // Fall through
      }
    }

    // 3. Compact Key-Value pipeline format (contains :)
    if (trimmed.includes(":")) {
      const result: Record<string, any> = {};
      const pairs = trimmed.split("|");
      for (const pair of pairs) {
        if (!pair) continue;
        const colonIdx = pair.indexOf(":");
        if (colonIdx === -1) continue;
        const key = unescapeParamToken(pair.slice(0, colonIdx).trim());
        const rawVal = pair.slice(colonIdx + 1).trim();
        if (!key) continue;

        if (rawVal.startsWith("[") && rawVal.endsWith("]")) {
          const inner = rawVal.slice(1, -1);
          result[key] = inner
            ? inner.split(",").map((v) => unescapeParamToken(v.trim()))
            : [];
        } else if (rawVal.includes(",")) {
          result[key] = rawVal
            .split(",")
            .map((v) => unescapeParamToken(v.trim()));
        } else {
          result[key] = unescapeParamToken(rawVal);
        }
      }
      return result as T;
    }

    // 4. Comma-separated array (e.g. sorts "-invoiceDate,invoiceNo")
    if (trimmed.includes(",")) {
      return trimmed.split(",").map((v) => unescapeParamToken(v.trim())) as T;
    }

    return null;
  } catch {
    return null;
  }
}

export function pageToPath(
  page: PageKey,
  tab?: string,
  extraParams?: Record<string, string | number | boolean | undefined | null>,
): string {
  let slug: string = page === "dashboard" ? "" : page;
  if (page === "permission" || page === "erp-permissions-core") {
    slug = "permission";
  } else if (page === "loans") {
    slug = LOANS_TOOL_PATH.slice(1);
  }
  const base = slug ? `/${slug}` : "/";
  const searchParams = new URLSearchParams();

  const effectiveTab =
    tab ||
    (page === "erp-invoices" || page === "garage-cases"
      ? "dashboard"
      : page === "garage-cases-v2"
        ? "overview"
        : page === "garage-procurement"
          ? "requests"
          : undefined);
  if (effectiveTab) {
    searchParams.set(ErpUrlQueryParam.TAB, effectiveTab);
  }

  if (extraParams) {
    Object.entries(extraParams).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") {
        searchParams.set(k, String(v));
      }
    });
  }

  const query = searchParams.toString();
  return query ? `${base}?${query}` : base;
}

export function pageToUrl(
  page: PageKey,
  tab?: string,
  extraParams?: Record<string, string | number | boolean | undefined | null>,
): string {
  const origin =
    typeof window !== "undefined" ? window.location.origin : "http://localhost";
  return origin + pageToPath(page, tab, extraParams);
}

export function pathToPage(
  pathname: string,
  search: string,
): {
  page: PageKey;
  tab?: string;
  instanceIndex: 1 | 2;
  searchParams: URLSearchParams;
} | null {
  const slug = pathname.replace(/^\//, "");
  let page: PageKey | undefined;

  if (slug === "") {
    page = "dashboard";
  } else if (
    slug === "erp-invoices-out" ||
    slug === "erp-invoices-in" ||
    slug === "erp-invoices-draft" ||
    slug === "invoice-dashboard" ||
    slug === "erp-invoice"
  ) {
    page = "erp-invoices";
  } else if (slug === "garage-dashboard") {
    page = "garage-cases";
  } else if (slug === "garage-cashflow") {
    page = "garage-cashflow";
  } else if (
    slug === "loans-tool" ||
    slug === "tools/loans" ||
    slug === "loans" ||
    slug === "public/loans-tool" ||
    slug === "public/loans"
  ) {
    page = "loans";
  } else if (
    slug === "permission" ||
    slug === "permissions" ||
    slug === "erp-permissions-core"
  ) {
    page = "permission";
  } else {
    page = ALL_PAGE_KEYS.includes(slug as PageKey)
      ? (slug as PageKey)
      : LEGACY_SLUGS[slug];
  }

  if (page === undefined) return null;
  const searchParams = new URLSearchParams(search);
  let tab = searchParams.get(ErpUrlQueryParam.TAB) ?? undefined;
  const viewParam = searchParams.get(ErpUrlQueryParam.VIEW);

  // Normalize tab for erp-invoices / erp-invoices-in / erp-invoices-out / invoice-dashboard / erp-invoices-draft
  if (slug === "invoice-dashboard") {
    tab = "dashboard";
  } else if (slug === "erp-invoices-draft") {
    tab = "draft";
  } else if (slug === "erp-invoices-out") {
    if (tab === "lines" || viewParam === "lines" || tab === "out-lines") {
      tab = "out-lines";
    } else {
      tab = "out";
    }
  } else if (slug === "erp-invoices-in") {
    if (tab === "lines" || viewParam === "lines" || tab === "in-lines") {
      tab = "in-lines";
    } else {
      tab = "in";
    }
  } else if (slug === "erp-invoice" || page === "erp-invoices") {
    if (tab === "in") {
      tab = "in";
    } else if (tab === "in-lines" || tab === "lines" || viewParam === "lines") {
      tab = "in-lines";
    } else if (tab === "out") {
      tab = "out";
    } else if (tab === "out-lines") {
      tab = "out-lines";
    } else if (tab === "draft") {
      tab = "draft";
    } else if (tab === "dashboard" || !tab) {
      tab = "dashboard";
    }
  } else if (slug === "garage-dashboard") {
    tab = "dashboard";
  } else if (slug === "garage-cases-v2" || page === "garage-cases-v2") {
    tab = GARAGE_CASES_V2_TABS.includes(tab ?? "") ? tab : "overview";
  } else if (slug === "garage-debts-v2") {
    // URL công nợ cũ: tab overview cũ nay là debts-overview; phải thu, phải trả giữ nguyên key.
    tab = tab === "receivable" || tab === "payable" ? tab : "debts-overview";
  } else if (slug === "garage-cases" || page === "garage-cases") {
    if (tab === "cases") {
      tab = "cases";
    } else {
      tab = "dashboard";
    }
  } else if (slug === "garage-cashflow" || page === "garage-cashflow") {
    if (
      tab === GarageCashflowTabKey.VOUCHERS ||
      tab === GarageCashflowTabKey.FORECAST
    ) {
      // keep valid tab
    } else {
      tab = GarageCashflowTabKey.DASHBOARD;
    }
  } else if (
    slug === "garage-debts" ||
    page === "garage-debts" ||
    slug === "garage-partners" ||
    slug === "garage-customers"
  ) {
    if (
      tab === GarageDebtsTabKey.RECEIVABLES ||
      tab === GarageDebtsTabKey.PAYABLES ||
      tab === GarageDebtsTabKey.CUSTOMERS ||
      tab === GarageDebtsTabKey.OVERVIEW
    ) {
      // keep valid tab
    } else {
      tab = GarageDebtsTabKey.OVERVIEW;
    }
  }

  const instanceParam = searchParams.get(ErpUrlQueryParam.INSTANCE_INDEX);
  const instanceIndex: 1 | 2 = instanceParam === "2" ? 2 : 1;

  return { page, tab, instanceIndex, searchParams };
}
