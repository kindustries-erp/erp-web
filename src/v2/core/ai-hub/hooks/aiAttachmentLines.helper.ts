import type {
  AiReadSource,
  AiEnsureItemInput,
  AiEnsuredItem,
  AiInvoicePreview,
  AiNewItemDraft,
  AiReadLine,
} from "../aiHub.type";

const normalizeName = (value: string): string =>
  value.normalize("NFC").trim().toLowerCase().replace(/\s+/g, " ");

const round3 = (value: number): number => Math.round(value * 1000) / 1000;

/**
 * Gộp kết quả đọc của nhiều tệp thành một danh sách dòng.
 * Trùng mã (không phân biệt hoa thường), hoặc cùng tên khi không có mã, thì cộng số lượng.
 */
export function mergePreviewLines(previews: AiInvoicePreview[]): AiReadLine[] {
  const lines: AiReadLine[] = [];
  const indexByKey = new Map<string, number>();
  for (const preview of previews) {
    for (const line of preview.lines) {
      const code = (line.itemCode ?? "").trim();
      const mergeKey = code
        ? `code:${code.toUpperCase()}`
        : `name:${normalizeName(line.itemName)}`;
      const at = indexByKey.get(mergeKey);
      if (at !== undefined) {
        const current = lines[at];
        lines[at] = {
          ...current,
          qty: round3(current.qty + line.qtyRequested),
          estUnitPrice: current.estUnitPrice ?? line.estUnitPrice,
        };
        continue;
      }
      indexByKey.set(mergeKey, lines.length);
      lines.push({
        key: `ai-${lines.length + 1}`,
        itemName: line.itemName.trim(),
        itemCode: code,
        unit: line.unit,
        qty: line.qtyRequested,
        estUnitPrice: line.estUnitPrice,
        itemType: line.itemType,
        lineType: line.lineType,
        isNew: line.match.status === "NEW",
      });
    }
  }
  return lines;
}

/** Món mới để hỏi tạo mã: mặc định chọn hết. */
export const toNewItemDrafts = (lines: AiReadLine[]): AiNewItemDraft[] =>
  lines
    .filter((line) => line.isNew)
    .map((line) => ({
      key: line.key,
      selected: true,
      itemName: line.itemName,
      itemCode: line.itemCode,
      itemType: line.itemType,
      unit: line.unit,
    }));

/** Món đã chọn hợp lệ (có tên) -> payload tạo mã hàng. */
export const selectedNewItems = (drafts: AiNewItemDraft[]): AiNewItemDraft[] =>
  drafts.filter((draft) => draft.selected && draft.itemName.trim());

export const toEnsureInputs = (drafts: AiNewItemDraft[]): AiEnsureItemInput[] =>
  drafts.map((draft) => ({
    itemName: draft.itemName.trim(),
    ...(draft.itemCode.trim() ? { itemCode: draft.itemCode.trim() } : {}),
    ...(draft.unit?.trim() ? { unit: draft.unit.trim() } : {}),
    itemType: draft.itemType,
  }));

/** Dòng mới không được tạo mã thì để trống mã (mã đề xuất chưa có trong danh mục). */
export const clearNewCodes = (lines: AiReadLine[]): AiReadLine[] =>
  lines.map((line) => (line.isNew ? { ...line, itemCode: "" } : line));

/**
 * Gắn mã vừa tạo vào dòng tương ứng. `ensured` theo đúng thứ tự `created`
 * (các món đã chọn); món không được chọn thì để trống mã.
 */
export function applyEnsuredItems(
  lines: AiReadLine[],
  created: AiNewItemDraft[],
  ensured: AiEnsuredItem[],
): AiReadLine[] {
  const byKey = new Map(
    created.map((draft, index) => [draft.key, { draft, item: ensured[index] }]),
  );
  return lines.map((line) => {
    if (!line.isNew) return line;
    const hit = byKey.get(line.key);
    if (!hit?.item) return { ...line, itemCode: "" };
    return {
      ...line,
      itemName: hit.draft.itemName.trim() || line.itemName,
      itemCode: hit.item.itemCode,
      itemType: hit.item.itemType ?? hit.draft.itemType,
      isNew: false,
    };
  });
}

export interface ReadSourcesHandlers {
  onRead: (id: string) => void;
  onError: (id: string, error: unknown) => void;
  onSettled: (id: string) => void;
}

/** Đọc lần lượt từng tệp (tránh dồn nhiều lượt gọi AI cùng lúc); tệp lỗi không chặn tệp sau. */
export async function readSourcesInOrder(
  sources: AiReadSource[],
  readFile: (file: File) => Promise<AiInvoicePreview>,
  handlers: ReadSourcesHandlers,
): Promise<AiInvoicePreview[]> {
  const previews: AiInvoicePreview[] = [];
  for (const source of sources) {
    try {
      previews.push(await readFile(await source.load()));
      handlers.onRead(source.id);
    } catch (error) {
      handlers.onError(source.id, error);
    } finally {
      handlers.onSettled(source.id);
    }
  }
  return previews;
}

/** Sửa một món trong danh sách món mới theo `key`. */
export const patchDraft = (
  drafts: AiNewItemDraft[],
  key: string,
  patch: Partial<AiNewItemDraft>,
): AiNewItemDraft[] =>
  drafts.map((draft) => (draft.key === key ? { ...draft, ...patch } : draft));

/** Bản sao object bỏ một khóa (xóa lỗi của tệp đã đọc lại thành công). */
export function omitKey<T>(
  record: Record<string, T>,
  key: string,
): Record<string, T> {
  const next = { ...record };
  delete next[key];
  return next;
}
