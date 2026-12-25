// Helper dùng chung cho E2E kho garage: đọc bút toán qua API và dọn dữ liệu thử có kiểm kết quả.

/** Nhóm hàng dựng sẵn trên demo, có đủ tài khoản kho, doanh thu và giá vốn. */
export const PART_GROUP = process.env.E2E_ITEM_GROUP ?? "PHU-TUNG";

const round = (value) => Math.round(Number(value) || 0);

/** `{ "1563010": [Nợ, Có] }` của một bút toán. */
export function accountMap(entry) {
  const map = {};
  for (const line of entry?.lines ?? []) {
    const key = line.accountCode ?? "?";
    const sum = (map[key] ??= [0, 0]);
    sum[0] += round(line.debit);
    sum[1] += round(line.credit);
  }
  return map;
}

export const isBalanced = (entry) => {
  const sums = Object.values(accountMap(entry));
  const debit = sums.reduce((total, [d]) => total + d, 0);
  return debit > 0 && debit === sums.reduce((total, [, c]) => total + c, 0);
};

const sameMap = (got, want) =>
  Object.keys(got).length === Object.keys(want).length &&
  Object.entries(want).every(
    ([code, [debit, credit]]) =>
      got[code]?.[0] === debit && got[code]?.[1] === credit,
  );

/** Bộ đọc và kiểm bút toán. `call(method, path, body)` trả `{ status, ok, d }`. */
export function journalKit({ call, check, poll }) {
  /** Bút toán còn hiệu lực (chờ duyệt, đã ghi sổ) của một chứng từ, tìm theo số chứng từ; hai sổ thì gộp dòng. */
  const entryOf = async (sourceType, sourceId, reference) => {
    const list = await call(
      "GET",
      `/api/v2/journal-entries-finance?pageSize=50&search=${encodeURIComponent(reference)}`,
    );
    if (!list.ok) throw new Error(`đọc nhật ký chung lỗi ${list.status}`);
    const hits = (list.d?.items ?? []).filter(
      (e) =>
        e.sourceType === sourceType &&
        e.sourceId === sourceId &&
        ["PENDING", "POSTED"].includes(e.status),
    );
    if (!hits.length) return null;
    // Chứng từ nằm ở hai sổ có hai bút toán cặp (mỗi sổ một cái): gộp dòng để kiểm cả chứng từ.
    const entries = [];
    for (const hit of hits) {
      const one = await call(
        "GET",
        `/api/v2/journal-entries-finance/${hit.id}`,
      );
      if (one.d) entries.push(one.d);
    }
    entries.sort((x, y) => (y.invoiceFlag ?? -1) - (x.invoiceFlag ?? -1));
    if (!entries.length) return null;
    return {
      ...entries[0],
      lines: entries.flatMap((e) => e.lines ?? []),
      entries,
    };
  };

  /** Chờ bút toán khớp đúng tài khoản và số tiền; `want` null là không được có bút toán. */
  const expectEntry = async (label, source, want) => {
    const read = () => entryOf(source.type, source.id, source.reference);
    if (!want) {
      // Bút toán dựng sau commit: chờ một nhịp rồi mới kết luận là không có.
      await new Promise((res) => setTimeout(res, 2000));
      const left = await poll(read, (entry) => !entry);
      check(label, !left, left ? JSON.stringify(accountMap(left)) : "");
      return null;
    }
    const entry = await poll(read, (e) => e && sameMap(accountMap(e), want));
    check(
      label,
      Boolean(entry) && sameMap(accountMap(entry), want) && isBalanced(entry),
      JSON.stringify(entry ? accountMap(entry) : null),
    );
    return entry;
  };
  return { entryOf, expectEntry };
}

/**
 * Dọn từng bước và báo FAIL khi API từ chối. `steps`: [nhãn, method, path, body?].
 * Lỗi một bước không chặn các bước sau.
 */
export async function tidy({ call, check }, steps) {
  const errors = [];
  for (const [label, method, path, body] of steps) {
    const r = await call(method, path, body).catch((e) => ({
      ok: false,
      status: e.message,
    }));
    if (!r.ok)
      errors.push(`${label}: ${r.status} ${JSON.stringify(r.d ?? "")}`);
  }
  check(
    `Dọn dữ liệu thử: ${steps.length} bước`,
    !errors.length,
    errors.join("; "),
  );
}

const NO_INVOICE = "/api/v2/goods-receipt-invoices-garage/no-invoice";
const linesOfReceipt = async (call, receiptId) =>
  (await call("GET", `/api/v2/garage-goods-receipts/${receiptId}`)).d?.lines ??
  [];

/** Kế toán chốt mọi dòng của phiếu nhập là không có hóa đơn. */
export const confirmNoInvoice = async (call, receiptId) =>
  call("POST", NO_INVOICE, {
    receiptLineIds: (await linesOfReceipt(call, receiptId)).map((l) => l.id),
  });

/** Bước dọn: phiếu đang chốt không có hóa đơn phải bỏ chốt trước khi hủy. */
export async function revertNoInvoiceSteps(call, receiptIds) {
  const ids = [];
  for (const id of receiptIds)
    for (const line of await linesOfReceipt(call, id))
      if ((line.noInvoiceQty ?? 0) > 0) ids.push(line.id);
  return ids.length
    ? [["bỏ chốt", "POST", `${NO_INVOICE}/revert`, { receiptLineIds: ids }]]
    : [];
}
