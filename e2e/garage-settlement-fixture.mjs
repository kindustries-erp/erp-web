// Dữ liệu thử chung cho E2E thu, chi theo khoản của phiếu dịch vụ garage (CÓ GHI DB, chỉ dev/demo): phiếu xe bảo hiểm
// đã hoàn thành, hai hóa đơn đầu ra và các dòng sổ quỹ. `cleanup` hủy phiếu, gỡ cấn, gỡ liên kết, xóa hóa đơn, phiếu,
// khách và hoàn tác lô sổ quỹ.
import { randomUUID } from "node:crypto";
import * as XLSX from "xlsx";
import { apiCall, apiLogin } from "./file-attachments-helpers.mjs";

export const CASES = "/api/v2/cases-garage";
export const SETTLEMENT = "/api/v2/case-settlement-process-garage";
export const STATEMENTS = "/api/v2/cashflow-vouchers-management";
export const VOUCHERS = "/api/v2/cashflow-garage/vouchers";
export const vnd = (n) => n.toLocaleString("vi-VN");

/** `label` là tên kịch bản, ghi vào ghi chú để tra. Nhập sổ quỹ cần tài khoản quản trị thử. */
export async function openSettlementFixture(label, admin) {
  const tag = String(Date.now()).slice(-7);
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());
  const call = apiCall(await apiLogin(admin));
  const send = async (method, path, body) => {
    const r = await call(method, path, body, {
      "Idempotency-Key": randomUUID(),
    });
    if (r.status >= 400)
      throw new Error(`${method} ${path} -> ${r.status} ${r.body?.message}`);
    return r.body?.operation ? r.body : (r.body?.data ?? r.body);
  };
  const cases = [];
  const invoices = [];
  let batchId = null;

  const stateOf = (caseId) => send("GET", `${SETTLEMENT}/cases/${caseId}`);

  /** Phiếu xe bảo hiểm: khách trả phần khấu trừ, bảo hiểm trả phần còn lại. */
  async function createCase({ completed = true } = {}) {
    const record = await send("POST", CASES, {
      licensePlate: `TT-${tag}${cases.length || ""}`,
      customerName: "Khách thử thanh toán",
      customerPhone: `09${tag}${cases.length}`,
      payerName: "Công ty Bảo hiểm thử",
      services: [
        {
          productTypeCode: "DV",
          productName: "Sơn cửa trước trái",
          unitName: "Công",
          quantity: 1,
          unitPrice: 5_000_000,
          taxRate: 8,
        },
      ],
      quote: {
        wantsInvoice: true,
        insuranceSplitWithTax: true,
        isInsuranceVehicle: true,
        insurerName: "Công ty Bảo hiểm thử",
        deductibleAmount: 1_000_000,
      },
    });
    cases.push(record);
    if (completed)
      for (const status of ["IN_PROGRESS", "COMPLETED"])
        await send("PATCH", `${CASES}/${record.id}/status`, { status });
    return record;
  }

  async function createInvoice(totalAmount, partner) {
    const no = `${invoices.length + 1}${tag}`;
    const { id } = await send("POST", "/api/v2/invoices", {
      invoiceNo: no,
      serialNo: "K26TST",
      invoiceDate: today,
      direction: "OUT",
      sellerName: "Garage thử",
      buyerName: partner,
      preVatAmount: totalAmount,
      vatAmount: 0,
      totalAmount,
      notes: `e2e ${label} ${tag}`,
    });
    invoices.push(id);
    return { id, no };
  }

  /** `rows`: `[số tiền thu, tên đối ứng, diễn giải]`; diễn giải bỏ trống thì dùng câu chung. */
  async function importStatements(rows) {
    const books = await send("GET", `${STATEMENTS}/cash-books`);
    const sheet = XLSX.utils.aoa_to_sheet([
      ["STT", "Ngày GD", "Thu", "Chi", "Số dư", "Diễn giải", "Tên đối ứng"],
      ...rows.map(([amount, who, text], i) => [
        i + 1,
        `${today.split("-").reverse().join("/")} 09:0${i}:00`,
        amount,
        0,
        0,
        text ?? `TT sua xe ${tag}`,
        who,
      ]),
    ]);
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, "So quy");
    const form = new FormData();
    form.append(
      "files",
      new Blob([XLSX.write(book, { type: "buffer", bookType: "xlsx" })]),
      `${tag}.xlsx`,
    );
    form.append("cashBookId", books[0].id);
    batchId = (await send("POST", `${STATEMENTS}/import`, form)).importBatchId;
  }

  /** Trả danh sách lỗi dọn; rỗng là sạch. */
  async function cleanup() {
    const left = [];
    const clean = (method, path, body) =>
      send(method, path, body).catch((e) => left.push(e.message));
    for (const { id } of cases) {
      for (const { debtId, vouchers, invoices: rows } of (await stateOf(id))
        .lines) {
        for (const v of vouchers)
          await clean("POST", `${SETTLEMENT}/release`, {
            debtId,
            voucherId: v.id,
            cancelVoucher: true,
            note: "E2E tự dọn",
          });
        if (rows.length)
          await clean("POST", `${SETTLEMENT}/release`, {
            debtId,
            allocationIds: rows.map((r) => r.id),
            note: "E2E tự dọn",
          });
      }
      // Phiếu không trả khoản nào (tạm ứng, chi khác) không có trong danh sách khoản.
      const rest = await send("GET", `${VOUCHERS}?caseId=${id}&pageSize=50`);
      for (const v of rest.items ?? [])
        if (v.caseId === id && v.status !== "CANCELLED")
          await clean("POST", `${VOUCHERS}/${v.id}/cancel`, {});
      // Phiếu đã hủy vẫn giữ liên kết dòng tiền, còn liên kết thì không hoàn tác được lô.
      for (const v of rest.items ?? [])
        if (
          v.caseId === id &&
          (await send("GET", `${VOUCHERS}/${v.id}/management-link`)).linked
        )
          await clean("DELETE", `${VOUCHERS}/${v.id}/management-link`, {});
      const d = await send("GET", `${CASES}/${id}/linked-invoices`);
      for (const l of Array.isArray(d) ? d : (d.items ?? []))
        await clean("DELETE", `${CASES}/${id}/linked-invoices/${l.id}`);
    }
    for (const id of invoices) await clean("DELETE", `/api/v2/invoices/${id}`);
    for (const { id } of cases) await clean("DELETE", `${CASES}/${id}`);
    for (const id of new Set(cases.map((c) => c.customerId).filter(Boolean)))
      await clean("DELETE", `/api/v2/customers-garage/${id}`);
    if (batchId) await clean("DELETE", `${STATEMENTS}/batch/${batchId}`);
    return left;
  }

  return {
    tag,
    today,
    send,
    stateOf,
    createCase,
    createInvoice,
    importStatements,
    cleanup,
  };
}
