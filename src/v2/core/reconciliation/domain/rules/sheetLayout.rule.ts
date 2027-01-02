import type { SheetGridColumn, SheetGridZone } from "../types/sheetGrid.types";

/** Cách xếp cột của một sheet do người dùng đổi; phần chưa đổi thì theo mặc định. */
export interface SheetGridLayout {
  order?: string[];
  hidden?: string[];
  /** Số cột đầu đứng yên, đếm cả cột đang ẩn. */
  pinned?: number;
}

/** Xếp theo thứ tự đã lưu. Cột mới thêm sau này đứng ngay sau cột vốn đứng trước nó. */
export function orderColumns(
  columns: SheetGridColumn[],
  order: string[] = [],
): SheetGridColumn[] {
  const byKey = new Map(columns.map((c) => [c.key, c]));
  const keys = order.filter((key) => byKey.has(key));
  if (!keys.length) return columns;
  const known = new Set(keys);
  columns.forEach(({ key }, i) => {
    if (known.has(key)) return;
    keys.splice(i ? keys.indexOf(columns[i - 1].key) + 1 : 0, 0, key);
    known.add(key);
  });
  return keys.map((key) => byKey.get(key)!);
}

export const hiddenByDefault = (columns: SheetGridColumn[]) =>
  columns.filter((c) => c.hiddenByDefault).map((c) => c.key);

/** Cột đứng trước cột điền đầu tiên là thông tin gốc, đứng sau là số tự tính. Sheet chỉ xem thì không chia. */
function withZones(columns: SheetGridColumn[]): SheetGridColumn[] {
  const firstFill = columns.findIndex((c) => c.tone === "fill");
  if (firstFill < 0) return columns;
  return columns.map((c, i) => ({
    ...c,
    zone: c.tone === "fill" ? "fill" : i < firstFill ? "info" : "calc",
  }));
}

export interface SheetZoneBand {
  /** Khóa cột đầu dải. */
  key: string;
  zone: SheetGridZone;
  span: number;
  pinned: boolean;
  /** Dải ghim liền với dải cùng khu vực thì để trống chữ, tên nằm ở dải sau. */
  labelled: boolean;
}

/** Dải tên khu vực theo các cột đang hiện, kể cả khi người dùng đã kéo cột đi chỗ khác. */
export function zoneBands(
  columns: SheetGridColumn[],
  isPinned: (key: string) => boolean,
): SheetZoneBand[] {
  const bands: SheetZoneBand[] = [];
  for (const { key, zone } of columns) {
    if (!zone) return [];
    const last = bands[bands.length - 1];
    const pinned = isPinned(key);
    if (last?.zone === zone && last.pinned === pinned) last.span += 1;
    else bands.push({ key, zone, span: 1, pinned, labelled: true });
  }
  return bands.map((band, i) => ({
    ...band,
    labelled: !band.pinned || bands[i + 1]?.zone !== band.zone,
  }));
}

/** Cột theo cách xếp đã lưu: đủ cột theo thứ tự mới, cột đang hiện, cột đang ẩn. */
export function arrangeColumns(
  columns: SheetGridColumn[],
  layout: SheetGridLayout,
) {
  const hiddenKeys = new Set(layout.hidden ?? hiddenByDefault(columns));
  const pinned =
    layout.pinned ?? columns.filter((column) => column.pinned).length;
  const ordered = orderColumns(withZones(columns), layout.order).map(
    (c, position) => ({
      ...c,
      position,
      pinned: position < pinned,
    }),
  );
  const isHidden = (c: SheetGridColumn) => !c.required && hiddenKeys.has(c.key);
  return {
    ordered,
    visible: ordered.filter((c) => !isHidden(c)),
    hidden: ordered.filter(isHidden),
    pinned,
  };
}

/** Đưa các cột tới trước cột `before`; `null` là về cuối. */
export function moveColumnKeys(
  order: string[],
  keys: string[],
  before: string | null,
): string[] {
  if (before !== null && keys.includes(before)) return order;
  const moving = order.filter((key) => keys.includes(key));
  const rest = order.filter((key) => !keys.includes(key));
  const at = before === null ? rest.length : rest.indexOf(before);
  return at < 0 ? order : [...rest.slice(0, at), ...moving, ...rest.slice(at)];
}

/**
 * Dời khối cột đang chọn qua một cột đang hiện. Trả cột mà khối sẽ đứng trước; `undefined` khi đã sát mép.
 */
export function stepTarget(
  visible: SheetGridColumn[],
  from: number,
  to: number,
  step: "left" | "right",
): string | null | undefined {
  if (step === "left") return visible[from - 1]?.key;
  return to + 1 < visible.length ? (visible[to + 2]?.key ?? null) : undefined;
}
