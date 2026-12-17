export enum V2FontSizePreset {
  XS = "xs",
  SM = "sm",
  MD = "md",
  LG = "lg",
  XL = "xl",
  XXL = "xxl",
  XXXL = "xxxl",
  XL4 = "4xl",
  XL5 = "5xl",
  XL6 = "6xl",
}

export type V2FontSizePresetType = V2FontSizePreset | `${V2FontSizePreset}`;

export interface V2FontSizeOption {
  value: V2FontSizePreset;
  basePx: number;
  scale: number;
  labelKey: string;
  defaultLabel: string;
  descriptionKey: string;
  defaultDescription: string;
}

export const V2_BASE_FONT_SIZE_PX = 13;

export const V2_FONT_SIZE_OPTIONS: readonly V2FontSizeOption[] = [
  {
    value: V2FontSizePreset.XS,
    basePx: 11,
    scale: Number((11 / V2_BASE_FONT_SIZE_PX).toFixed(4)),
    labelKey: "v2.userSettings.fontSize.presets.xs.label",
    defaultLabel: "Rất nhỏ (11px)",
    descriptionKey: "v2.userSettings.fontSize.presets.xs.desc",
    defaultDescription: "Tối ưu mật độ hiển thị cao nhất",
  },
  {
    value: V2FontSizePreset.SM,
    basePx: 12,
    scale: Number((12 / V2_BASE_FONT_SIZE_PX).toFixed(4)),
    labelKey: "v2.userSettings.fontSize.presets.sm.label",
    defaultLabel: "Nhỏ (12px)",
    descriptionKey: "v2.userSettings.fontSize.presets.sm.desc",
    defaultDescription: "Hiển thị gọn, tối đa mật độ dữ liệu bảng",
  },
  {
    value: V2FontSizePreset.MD,
    basePx: 13,
    scale: 1,
    labelKey: "v2.userSettings.fontSize.presets.md.label",
    defaultLabel: "Mặc định (13px)",
    descriptionKey: "v2.userSettings.fontSize.presets.md.desc",
    defaultDescription: "Kích thước chuẩn cân đối của hệ thống",
  },
  {
    value: V2FontSizePreset.LG,
    basePx: 14,
    scale: Number((14 / V2_BASE_FONT_SIZE_PX).toFixed(4)),
    labelKey: "v2.userSettings.fontSize.presets.lg.label",
    defaultLabel: "Lớn (14px)",
    descriptionKey: "v2.userSettings.fontSize.presets.lg.desc",
    defaultDescription: "Chữ rõ nét hơn cho màn hình độ phân giải cao",
  },
  {
    value: V2FontSizePreset.XL,
    basePx: 15,
    scale: Number((15 / V2_BASE_FONT_SIZE_PX).toFixed(4)),
    labelKey: "v2.userSettings.fontSize.presets.xl.label",
    defaultLabel: "Rất lớn (15px)",
    descriptionKey: "v2.userSettings.fontSize.presets.xl.desc",
    defaultDescription: "Tăng khả năng đọc tối đa trên toàn ứng dụng",
  },
  {
    value: V2FontSizePreset.XXL,
    basePx: 16,
    scale: Number((16 / V2_BASE_FONT_SIZE_PX).toFixed(4)),
    labelKey: "v2.userSettings.fontSize.presets.xxl.label",
    defaultLabel: "Cực lớn (16px)",
    descriptionKey: "v2.userSettings.fontSize.presets.xxl.desc",
    defaultDescription: "Phù hợp màn hình lớn và độ phân giải cao",
  },
  {
    value: V2FontSizePreset.XXXL,
    basePx: 17,
    scale: Number((17 / V2_BASE_FONT_SIZE_PX).toFixed(4)),
    labelKey: "v2.userSettings.fontSize.presets.xxxl.label",
    defaultLabel: "Tối đa (17px)",
    descriptionKey: "v2.userSettings.fontSize.presets.xxxl.desc",
    defaultDescription: "Cỡ chữ lớn giúp đọc dễ dàng",
  },
  {
    value: V2FontSizePreset.XL4,
    basePx: 18,
    scale: Number((18 / V2_BASE_FONT_SIZE_PX).toFixed(4)),
    labelKey: "v2.userSettings.fontSize.presets.4xl.label",
    defaultLabel: "Siêu lớn (18px)",
    descriptionKey: "v2.userSettings.fontSize.presets.4xl.desc",
    defaultDescription: "Phóng to rõ nét cho màn hình rộng",
  },
  {
    value: V2FontSizePreset.XL5,
    basePx: 19,
    scale: Number((19 / V2_BASE_FONT_SIZE_PX).toFixed(4)),
    labelKey: "v2.userSettings.fontSize.presets.5xl.label",
    defaultLabel: "Phóng đại (19px)",
    descriptionKey: "v2.userSettings.fontSize.presets.5xl.desc",
    defaultDescription: "Tăng kích thước hiển thị tối đa",
  },
  {
    value: V2FontSizePreset.XL6,
    basePx: 20,
    scale: Number((20 / V2_BASE_FONT_SIZE_PX).toFixed(4)),
    labelKey: "v2.userSettings.fontSize.presets.6xl.label",
    defaultLabel: "Cực đại (20px)",
    descriptionKey: "v2.userSettings.fontSize.presets.6xl.desc",
    defaultDescription: "Cỡ chữ lớn nhất (20px) dễ đọc từ xa",
  },
];

export function isV2FontSizePreset(value: unknown): value is V2FontSizePreset {
  return (
    value === V2FontSizePreset.XS ||
    value === V2FontSizePreset.SM ||
    value === V2FontSizePreset.MD ||
    value === V2FontSizePreset.LG ||
    value === V2FontSizePreset.XL ||
    value === V2FontSizePreset.XXL ||
    value === V2FontSizePreset.XXXL ||
    value === V2FontSizePreset.XL4 ||
    value === V2FontSizePreset.XL5 ||
    value === V2FontSizePreset.XL6
  );
}

export function resolveV2FontScale(preset: V2FontSizePresetType): number {
  const found = V2_FONT_SIZE_OPTIONS.find((item) => item.value === preset);
  return found ? found.scale : 1;
}

export function applyV2FontScale(
  preset: V2FontSizePresetType,
  targetElement: HTMLElement | null = typeof document !== "undefined"
    ? document.documentElement
    : null,
): number {
  const normalized = isV2FontSizePreset(preset) ? preset : V2FontSizePreset.MD;
  const scale = resolveV2FontScale(normalized);
  if (targetElement) {
    targetElement.style.setProperty("--app-font-scale", String(scale));
    targetElement.setAttribute("data-v2-font-size", normalized);
  }
  return scale;
}
