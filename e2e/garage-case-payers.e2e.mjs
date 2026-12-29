// E2E khung Bảo hiểm trả và Khách hàng trả ở phiếu dịch vụ garage (KINDU-6696), không ghi DB:
// mọi lệnh ghi phiếu bị chặn ở trình duyệt, ảnh dùng phiếu thật đã thay bằng dữ liệu mẫu.
// Trả về trang lưu đồ e2e/.artifacts/garage-case-payers/index.html.
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_CHROME_PATH.
import {
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";
import { FLOWS } from "./garage-case-payers.flows.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "garage-case-payers",
  title: "Phiếu dịch vụ: Bảo hiểm trả và Khách hàng trả",
  web: WEB,
  flows: FLOWS,
  dataNote: "Phiếu trong ảnh dùng dữ liệu mẫu, không ghi vào hệ thống.",
  checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const CASES = "/api/v2/cases-garage";
const check = (label, ok, detail) => flow.check("A", label, ok, detail);
const call = apiCall(await apiLogin(EMAIL));
const get = async (path) => {
  const r = await call("GET", path);
  if (r.status !== 200) throw new Error(`${path}: ${r.status}`);
  return r.body?.data ?? r.body;
};

const pages = await Promise.all(
  [1, 2, 3, 4].map((p) =>
    get(`${CASES}?caseSource=REGULAR&pageSize=200&page=${p}`),
  ),
);
const cases = pages.flatMap((p) => p.items);
const num = (v) => Number(v ?? 0);
const insured = cases.filter((c) => num(c.insurerReceivableAmount) > 0);
const native = insured.find((c) => c.origin === "NATIVE");
// Phiếu KGara có số khách trả khớp và phiếu lệch: soi vài phiếu đầu là đủ gặp cả hai loại.
const kgara = await Promise.all(
  insured
    .filter((c) => c.origin === "KGARA_SYNC")
    .slice(0, 12)
    .map((c) => get(`${CASES}/${c.id}`)),
);
const sumMatches = (d) =>
  Math.abs(
    num(d.customerReceivableAmount) +
      num(d.insurerReceivableAmount) -
      num(d.totalAmountWithTax),
  ) < 1;
const matched = kgara.find(
  (d) => sumMatches(d) && num(d.quoteDetail?.deductibleAmount) > 0,
);
const skewed = kgara.find((d) => !sumMatches(d));
const plain = cases.find(
  (c) => c.origin === "NATIVE" && !num(c.insurerReceivableAmount),
);
if (!native || !matched) throw new Error("DB thiếu phiếu bảo hiểm để kiểm");

/** Phiếu mẫu: giữ khung dữ liệu thật, thay tên, số xe và tiền. */
const sample = (d) => ({
  ...d,
  caseCode: "GR-PDV-MAU-01",
  licensePlate: "51A00001",
  chassisNumber: "KHUNGMAU0001",
  customerName: "Nguyễn Văn Mẫu",
  voucherCustomerName: "Nguyễn Văn Mẫu",
  customerPhone: "+84900000001",
  totalAmountWithTax: 5346000,
  preTaxAmount: 4950000,
  vatAmount: 396000,
  insurerReceivableAmount: 4345999.92,
  customerReceivableAmount: 1000000.08,
  services: [
    {
      ...d.services[0],
      productTypeCode: "DV",
      productCode: "DV-MAU",
      productName: "Sơn thân vỏ (mẫu)",
      description: "Sơn thân vỏ (mẫu)",
      unitName: "Công",
      quantity: 1,
      unitPrice: 4950000,
      amountBeforeTax: 4950000,
      taxRate: 8,
      amountWithTax: 5346000,
      lineDiscountRate: null,
      lineDiscountAmount: null,
    },
  ],
  quoteDetail: {
    ...d.quoteDetail,
    isInsuranceVehicle: true,
    wantsInvoice: true,
    insurerName: "Bảo hiểm Mẫu",
    customerPhone: "+84900000001",
    customerAddress: "1 Đường Mẫu",
    engineNumber: "MAYMAU0001",
    discountRate: null,
    discountAmount: null,
    deductibleAmount: 925926,
    penaltyAmount: null,
    preTaxAmount: 4950000,
    goodsTotalAmount: 4950000,
    totalPayableAmount: 5346000,
  },
});

/** Phiếu KGara có khi chưa nhập Bên bảo hiểm; ô này bắt buộc mới lưu được. */
const withInsurer = (d) => ({
  ...d,
  quoteDetail: {
    ...d.quoteDetail,
    insurerName: d.quoteDetail?.insurerName || "Bảo hiểm Mẫu",
  },
});
const EDITS = {
  [`${CASES}/${native.id}`]: sample,
  [`${CASES}/${matched.id}`]: withInsurer,
};

const session = await openBrowser({ email: EMAIL });
const errors = [];
const writes = [];
const guard = async (page) => {
  page.setDefaultTimeout(20000);
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route(`**${CASES}/**`, async (route) => {
    const request = route.request();
    if (request.method() !== "GET") {
      writes.push({ url: request.url(), body: request.postDataJSON() });
      return route.abort();
    }
    const change = EDITS[new URL(request.url()).pathname];
    if (!change) return route.fallback();
    const response = await route.fetch();
    const body = await response.json();
    const json = body.data
      ? { ...body, data: change(body.data) }
      : change(body);
    return route.fulfill({ response, json });
  });
};
const parts = (page) => {
  const totals = page.getByTestId("garage-case-entry-totals").first();
  const insurer = totals.getByTestId("garage-case-entry-insurer-pays");
  const customer = totals.getByTestId("garage-case-entry-customer-pays");
  const box = (name) => totals.getByRole("textbox", { name, exact: true });
  return { totals, insurer, customer, box };
};
const open = async (page, id) => {
  await page.goto(`${WEB}/cases-garage?tab=cases&open=${id}`, {
    waitUntil: "domcontentloaded",
  });
  await parts(page).totals.waitFor({ timeout: 45000 });
};
const edit = async (page) => {
  await page
    .getByRole("button", { name: "Chuyển sang chế độ chỉnh sửa" })
    .locator("visible=true")
    .first()
    .click();
  await page
    .getByRole("button", { name: "Lưu thay đổi" })
    .locator("visible=true")
    .first()
    .waitFor();
};
const type = async (page, name, value) => {
  const input = parts(page).box(name);
  await input.click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.type(String(value));
  await input.press("Tab");
};
const text = async (locator) =>
  (await locator.innerText()).replace(/\s+/g, " ");
const has = (value, list) => list.every((x) => value.includes(x));
const vn = (v) => num(v).toLocaleString("vi-VN", { maximumFractionDigits: 2 });

/** Ảnh và thao tác nhập trên phiếu mẫu. */
async function runSample(page) {
  const { totals, insurer, customer, box } = parts(page);
  await open(page, native.id);
  const [i, c] = [await text(insurer), await text(customer)];
  check(
    "Bảo hiểm trả: hai khoản đánh số, tổng (1) + (2)",
    has(i, ["4.024.074", "321.925,92", "(1) + (2)", "4.345.999,92"]),
    i,
  );
  check(
    "Khách hàng trả: ba khoản đánh số, tổng (1) + (2) + (3)",
    has(c, ["925.926", "74.074,08", "(1) + (2) + (3)", "1.000.000,08"]) &&
      !c.includes("Chênh lệch"),
    c,
  );
  await customer.scrollIntoViewIfNeeded();
  await flow.shot(
    page,
    "A",
    "view",
    [[null, "Mở phiếu xe bảo hiểm, kéo xuống cuối cột Thông tin báo giá"]],
    { show: [insurer, customer] },
  );

  await edit(page);
  check(
    "Đang sửa vẫn có ô nhập phía bảo hiểm và phía khách",
    (await box("Bảo hiểm trả").isVisible()) &&
      (await box("Khách hàng trả").isVisible()),
  );
  check(
    "Chế tài chưa nhập thì ô để trống",
    (await box("Giảm trừ / Chế tài").inputValue()) === "",
  );
  await flow.shot(
    page,
    "A",
    "deduction",
    [[box("Miễn thường"), "Nhập số tiền miễn thường"]],
    { show: [totals] },
  );
  await type(page, "Miễn thường", 1000000);
  check(
    "Nhập Miễn thường 1.000.000 thì bảo hiểm còn 3.950.000 trước thuế",
    (await box("Bảo hiểm trả").inputValue()) === "3.950.000" &&
      has(await text(insurer), ["4.266.000"]) &&
      has(await text(customer), ["1.080.000"]),
  );
  await flow.shot(
    page,
    "A",
    "customer",
    [[box("Khách hàng trả"), "Nhập tổng khách trả trước thuế"]],
    { show: [totals] },
  );
  await type(page, "Khách hàng trả", 1200000);
  check(
    "Nhập Khách hàng trả 1.200.000 thì phần vượt 200.000 vào Chế tài",
    (await box("Miễn thường").inputValue()) === "1.000.000" &&
      (await box("Giảm trừ / Chế tài").inputValue()) === "200.000" &&
      has(await text(customer), ["1.296.000"]),
  );
  await flow.shot(
    page,
    "A",
    "insurer",
    [[box("Bảo hiểm trả"), "Nhập số bảo hiểm duyệt trước thuế"]],
    { show: [totals] },
  );
  await type(page, "Bảo hiểm trả", 3450000);
  check(
    "Nhập Bảo hiểm trả 3.450.000 thì khách trả 1.500.000 trước thuế",
    (await box("Khách hàng trả").inputValue()) === "1.500.000" &&
      has(await text(insurer), ["3.726.000"]) &&
      has(await text(customer), ["1.620.000"]),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  const overflow = await totals.evaluate((el) =>
    Math.max(
      ...[el, ...el.querySelectorAll("section")].map(
        (n) => n.scrollWidth - n.clientWidth,
      ),
    ),
  );
  check("Điện thoại: hai khung không tràn ngang", overflow <= 1, overflow);
}

/** Phiếu KGara thật: đúng số đã lưu, và số gửi đi khi sửa là số đã gồm thuế. */
async function runKgara(page) {
  const { insurer, customer } = parts(page);
  await open(page, matched.id);
  const [i, c] = [await text(insurer), await text(customer)];
  check(
    "Phiếu KGara: hai tổng đúng số đã lưu, không báo Chênh lệch",
    i.includes(vn(matched.insurerReceivableAmount)) &&
      c.includes(vn(matched.customerReceivableAmount)) &&
      !c.includes("Chênh lệch"),
  );
  await edit(page);
  const q = matched.quoteDetail;
  const next = num(q.deductibleAmount) + 100000;
  await type(page, "Miễn thường", next);
  await page
    .getByRole("button", { name: "Lưu thay đổi" })
    .locator("visible=true")
    .first()
    .click();
  await page.waitForTimeout(1500);
  const sent = JSON.stringify(writes.map((w) => w.body));
  const value = num(sent.match(/"insurerReceivableAmount":"?([\d.]+)/)?.[1]);
  const expected = num(matched.insurerReceivableAmount) - 100000 * 1.08;
  check(
    "Phiếu KGara: tăng Miễn thường 100.000 thì số bảo hiểm gửi đi giảm 108.000 (đã gồm thuế)",
    Math.abs(value - expected) < 2,
    `gửi ${value}, cần ${expected}`,
  );
}

async function runOthers(page) {
  if (skewed) {
    await open(page, skewed.id);
    const c = await text(parts(page).customer);
    check(
      "Phiếu KGara lệch số: có dòng Chênh lệch (3), tổng vẫn là số đã lưu",
      has(c, [
        "Chênh lệch",
        "(1) + (2) + (3) + (4)",
        vn(skewed.customerReceivableAmount),
      ]),
    );
  }
  if (plain) {
    await open(page, plain.id);
    check(
      "Xe không có bảo hiểm thì không có hai khung",
      (await parts(page).totals.locator("section").count()) === 0,
    );
  }
}

const tabs = [];
try {
  for (let n = 0; n < 3; n++) {
    const page = await newSharpPage(session.browser, session.page);
    await guard(page);
    tabs.push(page);
  }
  await Promise.all([
    runSample(tabs[0]),
    runKgara(tabs[1]),
    runOthers(tabs[2]),
  ]);
  check("Không có lỗi JavaScript", errors.length === 0, errors.join(" | "));
} catch (error) {
  check("Chạy hết kịch bản", false, error?.message);
  await flow.shotError(...tabs);
} finally {
  await session.browser.close();
}
process.exit(await flow.finish());
