import { accountingGuideEn } from "./accounting.en.data";
import { accountingGuideVi } from "./accounting.vi.data";
import { adminGuideEn } from "./admin.en.data";
import { adminGuideVi } from "./admin.vi.data";
import type { ErpHomeGuideEntry } from "./erpHomeGuide.type";
import { garageGuideEn } from "./garage.en.data";
import { garageGuideVi } from "./garage.vi.data";
import { inventoryGuideEn } from "./inventory.en.data";
import { inventoryGuideVi } from "./inventory.vi.data";
import { manufacturingGuideEn } from "./manufacturing.en.data";
import { manufacturingGuideVi } from "./manufacturing.vi.data";
import { purchasingGuideEn } from "./purchasing.en.data";
import { purchasingGuideVi } from "./purchasing.vi.data";
import { salesGuideEn } from "./sales.en.data";
import { salesGuideVi } from "./sales.vi.data";
import { settingsGuideEn } from "./settings.en.data";
import { settingsGuideVi } from "./settings.vi.data";

const vi = {
  ...salesGuideVi,
  ...purchasingGuideVi,
  ...inventoryGuideVi,
  ...manufacturingGuideVi,
  ...garageGuideVi,
  ...accountingGuideVi,
  ...adminGuideVi,
  ...settingsGuideVi,
};

/** Bản tiếng Anh thiếu thẻ nào so với tiếng Việt thì lỗi biên dịch. */
const en: Record<keyof typeof vi, ErpHomeGuideEntry> = {
  ...salesGuideEn,
  ...purchasingGuideEn,
  ...inventoryGuideEn,
  ...manufacturingGuideEn,
  ...garageGuideEn,
  ...accountingGuideEn,
  ...adminGuideEn,
  ...settingsGuideEn,
};

export const ERP_HOME_GUIDES: Record<
  "vi" | "en",
  Record<string, ErpHomeGuideEntry>
> = { vi, en };
