// Số liệu ví dụ cho ảnh của `garage-audit-columns.e2e.mjs`: giữ khung phản hồi thật, thay mọi thông tin của phiếu
// và khách, nên ảnh không cần làm mờ.
const NONE = {
  insurerReceivableAmount: null,
  insurerPaidAmount: 0,
  insurerOutstandingAmount: null,
  unassignedCommissionAmount: 0,
  supplierExcessAmount: 0,
  overCollectedAmount: 0,
  overPaidAmount: 0,
  dataWarnings: [],
  einvoices: [],
  linkedInvoiceNumbers: [],
  linkedInvoiceCount: 0,
};
/** [KH phải thu, đã thu, còn], [BH ...] hoặc null, thuế, số hóa đơn, [phải trả, đã trả, còn] hoặc null. */
const ROWS = [
  [[28.5, 21.7, 6.8], null, 2.11, "00001234", [16.2, 10, 6.2]],
  [[3, 3, 0], [42.6, 0, 42.6], 3.377, "00001240", [24.9, 24.9, 0]],
  [[5.2, 5.2, 0], null, 0, null, [2.1, 0, 2.1]],
  [[9.75, 0, null], null, 0.722, null, null],
];
const vnd = (millions) =>
  millions === null ? null : Math.round(millions * 1_000_000);
const add = (a, b) => (a === null || b === null ? null : a + b);

const toItem = ([customer, insurer, vat, invoice, payable], i) => {
  const bh = insurer ?? [0, 0, customer[2] === null ? null : 0];
  const [total, paid, due] = customer.map((v, at) => add(v, bh[at]));
  return {
    ...NONE,
    id: `00000000-0000-4000-8000-00000000000${i + 1}`,
    caseCode: `GR-PDV-000${i + 1}`,
    licensePlate: `51A-000.0${i + 1}`,
    customerReceivableAmount: vnd(customer[0]),
    customerPaidAmount: vnd(customer[1]),
    customerOutstandingAmount: vnd(customer[2]),
    ...(insurer && {
      insurerReceivableAmount: vnd(insurer[0]),
      insurerPaidAmount: vnd(insurer[1]),
      insurerOutstandingAmount: vnd(insurer[2]),
    }),
    totalAmountWithTax: vnd(total),
    paidAmount: vnd(paid),
    outstandingAmount: vnd(due),
    payableAmount: payable && vnd(payable[0]),
    paidOutAmount: payable ? vnd(payable[1]) : 0,
    remainingPayable: payable && vnd(payable[2]),
    payablePartsAmount: payable && vnd(payable[0] * 0.75),
    payableOutsourceAmount: payable && vnd(payable[0] * 0.25),
    payableCommissionAmount: payable && 0,
    payableOtherAmount: payable && 0,
    vatAmount: vnd(vat),
    ...(invoice && {
      linkedInvoiceNumbers: [invoice],
      linkedInvoiceCount: 1,
      linkedInvoiceOutCount: 1,
    }),
  };
};

/** Trường chữ của khách và xe: thay hết để không lọt dữ liệu thật vào ảnh. */
const maskText = (item, i) =>
  Object.fromEntries(
    Object.entries(item).map(([key, value]) =>
      typeof value === "string" && /name|customer|phone|payer/i.test(key)
        ? [key, /status/i.test(key) ? value : `Ví dụ ${i + 1}`]
        : [key, value],
    ),
  );

/** Handler cho `page.route` của danh sách phiếu. */
export async function sampleCases(route) {
  const response = await route.fetch();
  const json = await response.json();
  const body = json.data?.items ? json.data : json;
  const samples = ROWS.map(toItem);
  body.items = body.items
    .slice(0, ROWS.length)
    .map((item, i) => ({ ...maskText(item, i), ...samples[i] }));
  for (const key of Object.keys(body.summaries ?? {})) {
    const field = key === "costProgress" ? "payableAmount" : key;
    const sum = samples.reduce((acc, x) => acc + (x[field] ?? 0), 0);
    if (body.summaries[key])
      body.summaries[key] = { pageSubtotal: sum, cumulative: sum, total: sum };
  }
  Object.assign(body.pagination, { total: ROWS.length, totalPages: 1 });
  await route.fulfill({ response, json });
}

/** Handler cho danh sách giá trị trong ô lọc của cột Phải thu KH. */
export async function sampleOptions(route) {
  const response = await route.fetch();
  const json = await response.json();
  const body = json.data?.items ? json.data : json;
  body.items = ROWS.map(([customer]) => String(vnd(customer[0]))).map(
    (value) => ({ value, label: value, count: 1 }),
  );
  if (body.pagination)
    Object.assign(body.pagination, { total: ROWS.length, next: null });
  await route.fulfill({ response, json });
}
