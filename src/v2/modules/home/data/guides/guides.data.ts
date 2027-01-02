import type { GuideFlow, GuideManifest } from "./guide.type";

export interface ProcessGuideSource {
  flows: readonly GuideFlow[];
  manifest: GuideManifest;
  /** Thư mục ảnh trong `public/`. */
  imageBase: string;
}

/**
 * Phân hệ đã có lưu đồ kèm hướng dẫn, nạp khi mở trang. Bỏ một dòng ở đây là phân hệ đó về sơ đồ cũ.
 * Thêm phân hệ: xem skill `modules/home`, mục "Lưu đồ kèm hướng dẫn".
 */
const LOADERS: Record<string, () => Promise<ProcessGuideSource>> = {
  accounting: async () => {
    const [{ ACCOUNTING_GUIDES }, manifest] = await Promise.all([
      import("./accounting"),
      import("./accounting/guide.generated.json"),
    ]);
    return {
      flows: ACCOUNTING_GUIDES,
      manifest: manifest.default as unknown as GuideManifest,
      imageBase: "/guides/accounting/",
    };
  },
};

export const hasProcessGuide = (group: string | null): boolean =>
  Boolean(group && Object.keys(LOADERS).includes(group));

export const loadProcessGuide = (group: string): Promise<ProcessGuideSource> =>
  LOADERS[group]();
