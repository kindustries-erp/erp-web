// E2E nhiều kho và điều chuyển Garage (KINDU-6243), chụp ảnh từng bước.
// A. Tồn kho > Danh mục kho: thêm kho xưởng bằng modal.
// B. Chứng từ kho > Điều chuyển kho: cùng chi nhánh, lưu nháp rồi ghi sổ một bước.
// C. Tồn kho: lọc theo kho xưởng, thẻ kho có khối "Đang nằm ở kho", bấm số phiếu mở phiếu điều chuyển.
// D. Khác chi nhánh: Gửi hàng (Đang chuyển) rồi Xác nhận đã nhận (Đã ghi sổ).
// E. Danh mục kho: xóa kho hỏi xác nhận; kho còn hàng thì bị từ chối.
// F. Phiếu nhập mua và phiếu xuất có ô chọn kho.
// G. Phiếu dịch vụ cần 5 cái, không chọn kho: tự lấy hết 4 ở kho xưởng rồi 1 ở kho chính.
// Kết quả xem được: ảnh và `index.html` một file (ảnh nhúng sẵn) trong `e2e/.artifacts/garage-warehouses/`.
// API phải chạy với `GARAGE_CASE_STOCK_ISSUE_FROM` đã đặt (ngày <= hôm nay).
// Cấu hình: E2E_WEB_URL, E2E_API_URL (suy từ PORT API, xem e2e-ports.mjs), E2E_PASSWORD (bắt buộc),
//   E2E_ADMIN_EMAIL (mặc định ai-test-admin@example.com), E2E_CHROME_PATH.
// Ghi DB (không chạy trên production): 1 mã hàng, 1 kho, 1 phiếu nhập khác, 2 phiếu điều chuyển, 1 phiếu dịch vụ.
// Dọn ở finally: hủy phiếu điều chuyển, hủy phiếu nhập, xóa mềm kho và mã hàng.
// Chạy: bun run e2e:garage-warehouses
import {
  SHOTS,
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";
import {
  PART_GROUP,
  accountMap,
  isBalanced,
  journalKit,
  tidy,
} from "./garage-stock-helpers.mjs";
import { createTour } from "./tour-page.mjs";

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const tag = String(Date.now()).slice(-8);
const ITEM = `E2EWH-${tag}`;
const ITEM_NAME = `E2E má phanh trước ${tag}`;
const SHOP_CODE = `KX${tag}`;
const SHOP_NAME = `E2E kho xưởng ${tag}`;
const today = new Date().toLocaleDateString("sv-SE", {
  timeZone: "Asia/Ho_Chi_Minh",
});
const RECEIPTS = "/api/v2/inventory-movements-garage-receipts";
const TRANSFERS = "/api/v2/inventory-movements-garage-transfers";
const WAREHOUSES = "/api/v2/warehouses-garage";

const FLOWS = {
  A: {
    title: "Khai báo kho",
    intro:
      "Mỗi chi nhánh có sẵn Kho chính và kho Hàng đang chuyển. Cần thêm kho nào thì khai báo kho đó kèm mục đích.",
  },
  B: {
    title: "Chuyển hàng trong cùng chi nhánh",
    intro:
      "Hàng chỉ đổi chỗ để, giá trị tồn của chi nhánh không đổi. Phiếu ghi sổ một lần, không có bút toán.",
  },
  C: {
    title: "Xem tồn và thẻ kho theo từng kho",
    intro:
      "Trang Tồn kho Garage lọc được theo kho; thẻ kho cho biết hàng đang nằm ở đâu.",
  },
  D: {
    title: "Chuyển hàng sang chi nhánh khác",
    intro:
      "Bên gửi gửi hàng, bên nhận kiểm rồi xác nhận. Bút toán ghi lúc nhận, theo giá vốn bên gửi.",
  },
  E: {
    title: "Các chặn và ô chọn kho trên phiếu",
    intro:
      "Kho còn hàng không xóa được. Phiếu xuất và phiếu nhập đều chọn được kho khi cần.",
  },
  G: {
    title: "Phiếu dịch vụ tự lấy hàng ở kho xưởng trước",
    intro:
      "Phiếu dịch vụ cần 5 cái, kho xưởng đang có 4. Hệ thống lấy hết kho xưởng, phần thiếu lấy ở kho chính.",
  },
};
const warehouseNames = {};
const tour = createTour({
  root: SHOTS,
  name: "garage-warehouses",
  title: "Garage: nhiều kho và điều chuyển",
  lead: "Đi theo một mã phụ tùng 10 cái, giá vốn 50.000: thêm kho xưởng, chuyển trong chi nhánh, chuyển sang chi nhánh khác, rồi xuất cho phiếu dịch vụ.",
  flows: FLOWS,
  checker: makeChecker(),
  readFacts: async () => ({
    label: "Tồn sau bước này",
    items: Object.entries(await spread()).map(([id, qty]) => [
      warehouseNames[id] ?? id,
      qty,
    ]),
  }),
});
const { check } = tour;

const raw = apiCall(await apiLogin(EMAIL));
let keySeq = 0;
const call = async (method, path, body) => {
  const r = await raw(method, path, body, {
    "idempotency-key": `e2e-warehouses-${tag}-${++keySeq}`,
  });
  return { status: r.status, ok: r.status < 300, d: r.body?.data ?? r.body };
};
const seen = (loc, timeout = 15000) =>
  loc
    .first()
    .waitFor({ timeout })
    .then(() => true)
    .catch(() => false);
/** Số lượng mã thử theo id kho */
const spread = async () =>
  Object.fromEntries(
    (
      (
        await call(
          "GET",
          `/api/v2/inventory-movements-garage-ledger/item-warehouses?itemCode=${ITEM}`,
        )
      ).d?.items ?? []
    ).map((row) => [row.warehouseId, row.qtyOnHand]),
  );
const waitSpread = async (expected) => {
  let now = {};
  for (let i = 0; i < 20; i++) {
    now = await spread();
    if (
      Object.keys(now).length === Object.keys(expected).length &&
      Object.entries(expected).every(([id, qty]) => now[id] === qty)
    )
      return [true, ""];
    await new Promise((res) => setTimeout(res, 500));
  }
  return [false, JSON.stringify(now)];
};

let itemId = null;
let shopId = null;
let receiptId = null;
let caseId = null;
let customerId = null;
const { browser, page } = await openBrowser({ email: EMAIL });
await page.setViewportSize({ width: 1600, height: 900 });
const shot = (...args) => tour.shot(page, ...args);
const button = (name) => page.getByRole("button", { name, exact: true });
const pickFrom = async (label, option) => {
  await page.getByRole("combobox", { name: label, exact: true }).last().click();
  const search = page.getByPlaceholder(/Tìm/).last();
  if (await seen(search, 1500)) await search.fill(option.split(" · ")[0]);
  await page
    .getByRole("option", { name: new RegExp(option) })
    .first()
    .click();
};
const searchList = async (text) => {
  const box = page.locator("input[placeholder^='Tìm kiếm']:visible").first();
  await box.waitFor({ timeout: 15000 });
  await box.fill(text);
};
const poll = async (read, done, tries = 40) => {
  let value = null;
  for (let i = 0; i < tries; i++) {
    value = await read();
    if (done(value)) break;
    await new Promise((res) => setTimeout(res, 500));
  }
  return value;
};
const journal = journalKit({ call, check, poll });
const openVouchers = async () => {
  await page.goto(`${WEB}/garage-stock-vouchers`, {
    waitUntil: "domcontentloaded",
  });
  await page
    .getByText("Chứng từ kho Garage", { exact: true })
    .first()
    .waitFor({ timeout: 40000 });
};
const openCreateMenu = async (name) => {
  await page
    .getByRole("button", { name: "Thao tác khác" })
    .first()
    .click({ timeout: 40000 });
  await button(name).last().click();
};
const openBalances = async () => {
  await page.goto(`${WEB}/garage-stock-balances`, {
    waitUntil: "domcontentloaded",
  });
  await page
    .getByRole("tab", { name: /Danh mục kho/ })
    .first()
    .waitFor({ timeout: 40000 });
};
/** Tạo phiếu điều chuyển trên giao diện, trả id phiếu */
const createTransfer = async (from, to, qty, flow, name, title, caption) => {
  await openVouchers();
  await openCreateMenu("Điều chuyển kho");
  await page.getByText("Phiếu điều chuyển mới", { exact: true }).waitFor();
  await pickFrom("Từ kho", from);
  await pickFrom("Đến kho", to);
  await page.getByLabel("Mã hàng").last().fill(ITEM);
  await page.waitForTimeout(900);
  const nameBox = page.getByLabel("Tên hàng").last();
  if (!(await nameBox.inputValue())) await nameBox.fill(ITEM_NAME);
  await page.getByLabel("Số lượng").last().fill(String(qty));
  await shot(flow, name, title, caption);
  const saved = page.waitForResponse(
    (r) => r.url().includes(TRANSFERS) && r.request().method() === "POST",
  );
  await button("Lưu nháp").click();
  return (await (await saved).json()).data?.id ?? null;
};

const transferIds = [];
try {
  const home = (await call("GET", "/api/v2/branches/garage-default")).d;
  const from = home?.branchId ?? home?.id;
  const all = (await call("GET", `${WAREHOUSES}?pageSize=100`)).d?.items ?? [];
  const main = all.find(
    (w) => w.branchId === from && w.purpose === "MAIN" && w.isDefault,
  );
  const transit = all.find(
    (w) => w.branchId === from && w.purpose === "TRANSIT",
  );
  const other = all.find(
    (w) => w.branchId !== from && w.purpose === "MAIN" && w.isDefault,
  );
  for (const w of all) warehouseNames[w.id] = `${w.name} (${w.branchName})`;
  const labelOf = (w) => `${w.name} · ${w.branchName}`;
  const item = await call("POST", "/api/v2/items-garage", {
    itemCode: ITEM,
    itemName: ITEM_NAME,
    unit: "Cái",
    itemType: "PT",
    itemGroup: PART_GROUP,
  });
  itemId = item.d?.id ?? null;
  const receipt = await call("POST", RECEIPTS, {
    voucherDate: today,
    branchId: from,
    remarks: `e2e garage-warehouses ${tag}`,
    lines: [
      {
        itemCode: ITEM,
        itemName: ITEM_NAME,
        unit: "Cái",
        qty: 10,
        unitCost: 50000,
      },
    ],
  });
  receiptId = receipt.d?.id ?? null;
  const posted = await call("POST", `${RECEIPTS}/${receiptId}/post`, {});
  check(
    "Dữ liệu nền: 10 cái ở kho chính",
    main && other && transit && item.ok && posted.ok,
    `${item.status} ${receipt.status} ${posted.status}`,
  );

  // ---------- A. Danh mục kho ----------
  await openBalances();
  await page
    .getByRole("tab", { name: /Danh mục kho/ })
    .first()
    .click();
  check(
    "A1 danh mục kho hiện kho có sẵn của các chi nhánh",
    await seen(page.getByText("Hàng đang chuyển", { exact: true })),
  );
  await shot(
    "A",
    "danh-muc-kho",
    "Mở danh mục kho",
    'Vào Tồn kho Garage, chọn tab "Danh mục kho". Mã thử vừa nhập 10 cái, đang nằm hết ở kho chính.',
    { facts: true },
  );
  await button("Thêm kho").click();
  await pickFrom("Chi nhánh", main.branchName);
  const modal = page.getByRole("dialog").last();
  await modal.getByRole("textbox").nth(0).fill(SHOP_CODE.toLowerCase());
  await modal.getByRole("textbox").nth(1).fill(SHOP_NAME);
  await shot(
    "A",
    "them-kho-xuong",
    "Thêm kho xưởng",
    'Bấm "Thêm kho", chọn chi nhánh, đặt mã, tên và mục đích. Dòng chữ dưới ô Mục đích cho biết kho đó dùng vào việc gì.',
  );
  await modal.getByRole("button", { name: "Lưu", exact: true }).click();
  check(
    "A2 thêm kho xưởng, danh mục hiện kho mới",
    await seen(page.getByText("Đã lưu kho", { exact: true })),
  );
  const shop = ((
    await call("GET", `${WAREHOUSES}?pageSize=100&search=${SHOP_CODE}`)
  ).d?.items ?? [])[0];
  shopId = shop?.id ?? null;
  check(
    "A3 kho lưu đúng mã viết hoa, mục đích, chi nhánh",
    shop?.code === SHOP_CODE &&
      shop?.purpose === "WORKSHOP" &&
      shop?.branchId === from,
    JSON.stringify(shop ?? null),
  );

  warehouseNames[shopId] = `Kho xưởng (${main.branchName})`;
  await page.locator("tbody").getByText(SHOP_NAME).first().waitFor();
  await shot(
    "A",
    "da-them-kho",
    "Kho mới có trong danh mục",
    "Kho xưởng vừa thêm chưa có mã hàng nào, sẵn sàng nhận hàng chuyển đến.",
  );

  // ---------- B. Cùng chi nhánh ----------
  const innerId = await createTransfer(
    labelOf(main),
    SHOP_NAME,
    4,
    "B",
    "cung-chi-nhanh-dien-phieu",
    "Lập phiếu chuyển 4 cái sang kho xưởng",
    'Vào Chứng từ kho Garage, mở mũi tên cạnh nút "Nhập mua hàng", chọn "Điều chuyển kho". Hai kho cùng chi nhánh nên phiếu nhắc chỉ cần ghi sổ một lần.',
  );
  if (innerId) transferIds.push(innerId);
  check(
    "B1 phiếu cùng chi nhánh nhắc ghi sổ một lần, không có nút Gửi hàng",
    (await seen(button("Ghi sổ"))) &&
      (await seen(page.getByText(/Hai kho cùng chi nhánh/))) &&
      !(await seen(button("Gửi hàng"), 500)),
  );
  await button("Ghi sổ").click();
  check(
    "B2 ghi sổ: 6 ở kho chính, 4 ở kho xưởng",
    ...(await waitSpread({ [main.id]: 6, [shopId]: 4 })),
  );
  await page.getByText("Đã ghi sổ", { exact: true }).first().waitFor();
  await shot(
    "B",
    "cung-chi-nhanh-da-ghi-so",
    "Ghi sổ, hàng đã đổi kho",
    'Lưu nháp rồi bấm "Ghi sổ". Phiếu sang trạng thái Đã ghi sổ.',
    { facts: true },
  );

  // ---------- C. Tồn theo kho ----------
  await openBalances();
  const filtered = page.waitForResponse(
    (r) => r.url().includes("/balances?") && r.url().includes(shopId),
  );
  await pickFrom("Kho", SHOP_NAME);
  // Bảng vẫn liệt kê mã hết hàng, nên chỉ xét mã có tồn trong kho này
  // Mã thử có thể nằm ngoài trang đầu, nên đọc hết các trang theo đúng bộ lọc màn hình vừa gửi
  const url = new URL((await filtered).url());
  const only = [];
  url.searchParams.set("pageSize", "200");
  for (let pageNo = 1, total = 1; (pageNo - 1) * 200 < total; pageNo++) {
    url.searchParams.set("page", String(pageNo));
    const part = await call("GET", `${url.pathname}${url.search}`);
    total = part.d?.pagination?.total ?? part.d?.total ?? 0;
    only.push(
      ...(part.d?.items ?? []).filter((row) => Number(row.qtyOnHand) !== 0),
    );
    if (pageNo === 1) console.log(`     tổng ${total} mã trong bảng`);
  }
  check(
    "C1 lọc theo kho xưởng chỉ còn mã thử, tồn 4",
    only.length === 1 &&
      only[0].itemCode === ITEM &&
      Number(only[0].qtyOnHand) === 4,
    JSON.stringify(only).slice(0, 160),
  );
  await searchList(ITEM);
  await page.getByText(ITEM, { exact: true }).first().waitFor();
  await page.waitForTimeout(1500);
  await shot(
    "C",
    "loc-ton-theo-kho",
    "Lọc bảng tồn theo kho xưởng",
    "Chọn kho ở ô lọc phía trên bảng. Bảng và số đếm trên các tab đều tính riêng cho kho đó: mã thử còn 4 cái.",
  );
  await page
    .locator("table tbody tr:visible")
    .filter({ hasText: ITEM })
    .first()
    .getByRole("button")
    .first()
    .click();
  check(
    "C2 thẻ kho có khối Đang nằm ở kho",
    await seen(page.getByText("Đang nằm ở kho", { exact: true })),
  );
  check(
    "C3 thẻ của một kho hiện dòng Chuyển kho",
    await seen(page.getByText("Chuyển kho", { exact: true })),
  );
  await shot(
    "C",
    "the-kho-theo-kho",
    "Thẻ kho của kho xưởng",
    'Bấm vào mã hàng để mở thẻ kho. Dòng "Chuyển kho" là 4 cái vừa chuyển đến; khối "Đang nằm ở kho" bên phải cho biết hàng nằm ở những kho nào.',
  );
  await page
    .getByRole("button", { name: /^GST/ })
    .or(page.getByText(/^GST/))
    .first()
    .click();
  check(
    "C4 bấm số phiếu trên thẻ kho mở phiếu điều chuyển",
    await seen(page.getByText(/Kho chính.*→|→/), 10000),
  );
  await shot(
    "C",
    "the-kho-mo-phieu",
    "Mở phiếu từ thẻ kho",
    "Bấm số phiếu trên thẻ kho để xem lại phiếu điều chuyển.",
  );

  // ---------- D. Khác chi nhánh ----------
  const outerId = await createTransfer(
    labelOf(main),
    labelOf(other),
    3,
    "D",
    "khac-chi-nhanh-dien-phieu",
    "Lập phiếu chuyển 3 cái sang chi nhánh khác",
    "Hai kho khác chi nhánh nên phiếu nhắc phải qua hai bước: bên gửi gửi hàng, bên nhận xác nhận.",
  );
  if (outerId) transferIds.push(outerId);
  await button("Gửi hàng").click();
  check(
    "D1 gửi: 3 cái nằm ở kho hàng đang chuyển",
    ...(await waitSpread({ [main.id]: 3, [shopId]: 4, [transit.id]: 3 })),
  );
  check(
    "D2 phiếu hiện Đang chuyển và nút Xác nhận đã nhận",
    (await seen(page.getByText("Đang chuyển", { exact: true }))) &&
      (await seen(button("Xác nhận đã nhận"))),
  );
  await shot(
    "D",
    "dang-chuyen",
    "Bên gửi bấm Gửi hàng",
    'Phiếu sang "Đang chuyển". Hàng rời kho chính, nằm tạm ở kho Hàng đang chuyển của bên gửi; giá trị vẫn thuộc chi nhánh gửi.',
    { facts: true },
  );
  await button("Xác nhận đã nhận").click();
  await page
    .getByText("Xác nhận đã nhận hàng?", { exact: true })
    .waitFor({ timeout: 10000 });
  await shot(
    "D",
    "xac-nhan-nhan-hang",
    "Bên nhận xác nhận",
    'Bên nhận kiểm đủ hàng rồi bấm "Xác nhận đã nhận". Bước này ghi bút toán nên phần mềm hỏi lại.',
  );
  await button("Xác nhận đã nhận").last().click();
  check(
    "D3 nhận: 3 cái vào kho chính của chi nhánh nhận",
    ...(await waitSpread({ [main.id]: 3, [shopId]: 4, [other.id]: 3 })),
  );
  await page.getByText("Đã ghi sổ", { exact: true }).first().waitFor();
  await shot(
    "D",
    "da-nhan",
    "Hàng vào kho bên nhận",
    "Phiếu Đã ghi sổ, có đủ ngày gửi và ngày nhận.",
    { facts: true },
  );
  const outer = (await call("GET", `${TRANSFERS}/${outerId}`)).d;
  await call("POST", "/api/v2/posting-flow-finance/sync", {
    scope: "STOCK",
    dateFrom: today,
    dateTo: today,
    ids: [outerId],
  });
  const entry = await poll(
    () => journal.entryOf("STOCK_TRANSFER", outerId, outer?.voucherNo),
    Boolean,
  );
  check(
    "D4 bút toán điều chuyển cân, giá trị 3 × 50.000",
    entry &&
      isBalanced(entry) &&
      // Mỗi chi nhánh một tài khoản con hàng tồn: bên nhận ghi Nợ, bên gửi ghi Có
      [0, 1].every((side) =>
        Object.entries(accountMap(entry)).some(
          ([code, sums]) => code.startsWith("156") && sums[side] === 150000,
        ),
      ),
    JSON.stringify(entry ? accountMap(entry) : null),
  );
  await page.goto(`${WEB}/journal-entries-finance`, {
    waitUntil: "domcontentloaded",
  });
  await button("Tạo bút toán").waitFor({ timeout: 40000 });
  await searchList(outer.voucherNo);
  const entryRow = page
    .locator("table tbody tr:visible")
    .filter({ hasText: outer.voucherNo })
    .first();
  await entryRow.waitFor({ timeout: 30000 });
  await entryRow.hover();
  await entryRow.getByRole("button", { name: "Xem chi tiết" }).first().click();
  await page.waitForTimeout(1500);
  await shot(
    "D",
    "but-toan-dieu-chuyen",
    "Bút toán giữa hai chi nhánh",
    "Trên Nhật ký chung: Nợ hàng tồn chi nhánh nhận, Có hàng tồn chi nhánh gửi, cùng 150.000 theo giá vốn bên gửi. Tài khoản 1388 giúp sổ của từng chi nhánh tự cân.",
  );

  // ---------- E. Xóa kho ----------
  await openBalances();
  await page
    .getByRole("tab", { name: /Danh mục kho/ })
    .first()
    .click();
  const row = page
    .locator("table tbody tr:visible")
    .filter({ hasText: SHOP_NAME })
    .first();
  await row.waitFor({ timeout: 15000 });
  await row.getByRole("button").last().click();
  await page.getByText("Xóa kho", { exact: true }).last().click();
  check(
    "E1 xóa kho phải xác nhận",
    await seen(page.getByText("Xóa kho?", { exact: true })),
  );
  await button("Xóa kho").last().click();
  check(
    "E2 kho còn hàng không xóa được",
    await seen(page.getByText("Không thể xóa kho", { exact: true })),
  );
  await shot(
    "E",
    "kho-con-hang-khong-xoa",
    "Xóa kho còn hàng thì bị chặn",
    "Xóa kho luôn hỏi lại. Kho xưởng còn 4 cái nên phần mềm từ chối và nhắc chuyển hết hàng đi trước.",
    { keepToast: true },
  );

  // ---------- F. Ô chọn kho trên phiếu ----------
  await openVouchers();
  await openCreateMenu("Xuất kho");
  check(
    "F1 phiếu xuất có ô Kho xuất",
    await seen(page.getByRole("combobox", { name: "Kho xuất" })),
  );
  await shot(
    "E",
    "phieu-xuat-chon-kho",
    "Ô Kho xuất trên phiếu xuất",
    "Để trống thì phần mềm tự lấy kho xưởng, thiếu mới lấy kho chính. Muốn lấy đúng một kho thì chọn kho đó.",
  );
  await openVouchers();
  await button("Nhập mua hàng").first().click();
  check(
    "F2 phiếu nhập mua có ô Kho nhập",
    await seen(page.getByRole("combobox", { name: "Kho nhập" })),
  );
  await shot(
    "E",
    "phieu-nhap-chon-kho",
    "Ô Kho nhập trên phiếu nhập mua hàng",
    "Để trống thì hàng vào kho chính của chi nhánh.",
  );

  // ---------- G. Phiếu dịch vụ ----------
  const garageCase = await call("POST", "/api/v2/cases-garage", {
    licensePlate: `KHO-${tag.slice(-5)}`,
    customerName: `E2E khách nhiều kho ${tag}`,
    customerPhone: `09${tag}`,
    services: [
      {
        productTypeCode: "PT",
        productCode: ITEM,
        productName: ITEM_NAME,
        quantity: 5,
        unitPrice: 80000,
        taxRate: 10,
      },
    ],
  });
  caseId = garageCase.d?.id ?? null;
  customerId = garageCase.d?.customerId ?? null;
  // Kho chính còn 3, kho xưởng còn 4: phiếu cần 5
  await page.goto(`${WEB}/cases-garage?tab=cases&open=${caseId}`, {
    waitUntil: "domcontentloaded",
  });
  const status = page.getByRole("button", { name: "Chuyển trạng thái" });
  await status.first().waitFor({ timeout: 40000 });
  await status.first().click();
  await button("Đang làm").last().click();
  const issue = await poll(
    async () =>
      (await call("GET", `/api/v2/cases-garage/${caseId}`)).d?.stockIssue,
    (v) => v?.status === "POSTED",
  );
  check(
    "G1 phiếu dịch vụ sang Đang làm: phiếu xuất kho tự ghi sổ",
    issue?.status === "POSTED",
    JSON.stringify(issue ?? null),
  );
  check(
    "G2 lấy hết 4 ở kho xưởng rồi 1 ở kho chính",
    ...(await waitSpread({ [main.id]: 2, [other.id]: 3 })),
  );
  const issueLink = page.getByRole("button", {
    name: `Mở phiếu xuất kho ${issue?.voucherNo}`,
  });
  // Khối Phiếu xuất kho nằm ở tab Tài chính của phiếu dịch vụ
  await page.reload({ waitUntil: "domcontentloaded" });
  await page
    .getByRole("tab", { name: /^Tài chính/ })
    .or(page.getByRole("button", { name: /^Tài chính/ }))
    .first()
    .click({ timeout: 40000 });
  await issueLink.first().waitFor({ timeout: 20000 });
  await shot(
    "G",
    "phieu-dich-vu-xuat-kho",
    "Phiếu dịch vụ sang Đang làm, hàng tự xuất kho",
    `Phần mềm tự lập và ghi sổ phiếu xuất ${issue?.voucherNo} cho 5 cái, xem ở tab Tài chính của phiếu dịch vụ. Kho xưởng hết hàng, kho chính bớt 1.`,
    { facts: true, focus: issueLink },
  );
  await openBalances();
  await searchList(ITEM);
  const itemRow = page
    .locator("table tbody tr:visible")
    .filter({ hasText: ITEM })
    .first();
  await itemRow.waitFor({ timeout: 20000 });
  await itemRow.getByRole("button").first().click();
  await seen(page.getByText("Đang nằm ở kho", { exact: true }));
  await page.waitForTimeout(1200);
  await shot(
    "G",
    "the-kho-cuoi",
    "Thẻ kho chung sau tất cả các bước",
    `Xem không lọc kho thì chuyển trong cùng chi nhánh được ẩn, vì tồn chung không đổi. Chuyển sang chi nhánh khác hiện một dòng xuất và một dòng nhập, nhưng không cộng vào tổng: tổng nhập vẫn là 10, tổng xuất là 5, khớp bảng tồn. Tồn cuối 5 cái: 3 ở ${other.branchName}, 2 ở ${main.branchName}.`,
  );
} catch (error) {
  check("Kịch bản chạy hết", false, error?.message ?? error);
  await tour.shotError(page);
} finally {
  await browser.close();
  // Kịch bản dừng giữa chừng thì phiếu còn ở nháp: nháp phải xóa, không hủy được
  const drafts = new Set();
  for (const id of transferIds)
    if ((await call("GET", `${TRANSFERS}/${id}`)).d?.status === "DRAFT")
      drafts.add(id);
  await tidy({ call, check }, [
    ...(caseId
      ? [["phiếu dịch vụ", "DELETE", `/api/v2/cases-garage/${caseId}`]]
      : []),
    ...transferIds
      .reverse()
      .map((id) =>
        drafts.has(id)
          ? ["xóa điều chuyển nháp", "DELETE", `${TRANSFERS}/${id}`]
          : ["hủy điều chuyển", "POST", `${TRANSFERS}/${id}/cancel`, {}],
      ),
    ...(receiptId
      ? [["hủy phiếu nhập", "POST", `${RECEIPTS}/${receiptId}/cancel`, {}]]
      : []),
    ...(shopId ? [["xóa kho", "DELETE", `${WAREHOUSES}/${shopId}`]] : []),
    ...(itemId
      ? [["xóa mã hàng", "DELETE", `/api/v2/items-garage/${itemId}`]]
      : []),
    ...(customerId
      ? [["xóa khách", "DELETE", `/api/v2/customers-garage/${customerId}`]]
      : []),
  ]);
}
process.exit(tour.finish());
