import {
  Briefcase,
  Calculator,
  Car,
  Cog,
  Factory,
  Package,
  ShoppingBag,
  ShoppingCart,
  UserCheck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import {
  WORKFLOW_BUSINESS_COLORS,
  type WorkflowCanvasTone,
} from "@/v2/core/workflow";

export interface EcosystemTierDef {
  id: string;
  labelKey: string;
  fallback: string;
  laneIds: string[];
}

export const ECOSYSTEM_TIERS: EcosystemTierDef[] = [
  {
    id: "operations",
    labelKey: "v2.home.tierOperations",
    fallback: "1. Vận hành & Đầu vào",
    laneIds: [
      "sec-sales",
      "sec-purchasing",
      "sec-manufacturing",
      "sec-garage",
      "sec-vinfast",
    ],
  },
  {
    id: "core",
    labelKey: "v2.home.tierCore",
    fallback: "2. Điều phối Kho & Tài chính",
    laneIds: ["sec-inventory", "sec-accounting"],
  },
  {
    id: "platform",
    labelKey: "v2.home.tierPlatform",
    fallback: "3. Nền tảng & Quản trị",
    laneIds: ["sec-admin", "sec-personal", "sec-settings"],
  },
];

export const LANE_TO_FLOW: Record<string, string> = {
  "sec-sales": "sales",
  "sec-purchasing": "purchasing",
  "sec-manufacturing": "manufacturing",
  "sec-garage": "garage",
  "sec-accounting": "finance",
};

export const OPS_LANE_IDS = [
  "sec-sales",
  "sec-purchasing",
  "sec-manufacturing",
  "sec-garage",
  "sec-vinfast",
  "sec-inventory",
];

export const CORE_PLATFORM_LANE_IDS = [
  "sec-accounting",
  "sec-admin",
  "sec-personal",
  "sec-settings",
];

export const LANE_ICONS: Record<string, LucideIcon> = {
  "sec-sales": ShoppingBag,
  "sec-purchasing": ShoppingCart,
  "sec-manufacturing": Factory,
  "sec-garage": Wrench,
  "sec-vinfast": Car,
  "sec-inventory": Package,
  "sec-accounting": Calculator,
  "sec-admin": UserCheck,
  "sec-personal": Briefcase,
  "sec-settings": Cog,
};

export const ECOSYSTEM_LINKS: Array<{ source: string; target: string }> = [
  { source: "sec-sales", target: "sec-inventory" },
  { source: "sec-sales", target: "sec-accounting" },
  { source: "sec-purchasing", target: "sec-inventory" },
  { source: "sec-purchasing", target: "sec-accounting" },
  { source: "sec-manufacturing", target: "sec-inventory" },
  { source: "sec-garage", target: "sec-accounting" },
  { source: "sec-garage", target: "sec-vinfast" },
  { source: "sec-inventory", target: "sec-accounting" },
  { source: "sec-admin", target: "sec-accounting" },
  { source: "sec-settings", target: "sec-admin" },
  { source: "sec-settings", target: "sec-accounting" },
];

export const TONE_COLOR: Record<WorkflowCanvasTone, string> = {
  green: WORKFLOW_BUSINESS_COLORS.income,
  orange: WORKFLOW_BUSINESS_COLORS.expense,
  teal: WORKFLOW_BUSINESS_COLORS.receivable,
  gold: WORKFLOW_BUSINESS_COLORS.warning,
  rose: WORKFLOW_BUSINESS_COLORS.expense,
  violet: WORKFLOW_BUSINESS_COLORS.report,
  slate: WORKFLOW_BUSINESS_COLORS.neutral,
};
