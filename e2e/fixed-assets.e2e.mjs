// E2E đơn mua chung → tài sản & công cụ dụng cụ → tính hằng tháng → biến động, kiểm kê, báo cáo (KINDU-6380..6383).
// A. Đơn mua chung: tạo, phát hành, xác nhận đã nhận trên màn hình, ra thẻ nháp và bút toán chờ duyệt.
// B. Mở thẻ từ đơn, đưa vào dùng; nhập một tài sản đầu kỳ.
// C. Hai yêu cầu chốt cùng lúc chỉ một lần thành công; bỏ chốt rồi chốt lại trên màn hình; bút toán cân.
// D. Điều chuyển sang Đào Trí rồi hủy phiếu; kiểm kê; báo cáo; chi phí Garage; trang khóa chi nhánh.
// Đo ở 1440 và 390px, chụp nền sáng và tối vào `e2e/.artifacts/fixed-assets/`.
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL, E2E_TAO_EMAIL, E2E_SUPPLIER_ID.
// Ghi DB (không chạy trên production): 1 đơn mua, 2 thẻ từ đơn, 1 thẻ đầu kỳ, kỳ 01/2027 của Phổ Quang, 1 phiếu, 1 biên bản. Dọn ở finally.
// Chạy: bun run e2e:fixed-assets
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import {
  SHOTS,
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const SUPPLIER =
  process.env.E2E_SUPPLIER_ID ?? "02c760ca-2a7c-454b-9c52-28712653062b";
const tag = String(Date.now()).slice(-6);
const ORDERS = "/api/v2/procurement-orders-erp";
const FA = "/api/v2/fixed-assets-finance";
const JOURNAL = "/api/v2/journal-entries-finance";
const MACHINE = `Máy nén khí ${tag}`;
const TOOLKIT = `Bộ cờ lê ${tag}`;
const LIFT = `Cầu nâng cũ ${tag}`;
const PERIOD = "2027-01";
const OUT = join(SHOTS, "fixed-assets");
mkdirSync(OUT, { recursive: true });

const { state, check } = makeChecker();
const MAKER = process.env.E2E_TAO_EMAIL ?? "ai-test-tao@example.com";
let seq = 0;
const caller = (token) => async (method, path, body) => {
  const r = await apiCall(token)(method, path, body, {
    "idempotency-key": `e2e-fa-${tag}-${++seq}`,
  });
  return { status: r.status, ok: r.status < 300, d: r.body?.data ?? r.body };
};
const call = caller(await apiLogin(EMAIL));
/** Người lập đơn khác người duyệt: hệ thống không cho tự duyệt */
const asMaker = caller(await apiLogin(MAKER));
const must = async (label, request) => {
  const r = await request;
  if (!r.ok)
    throw new Error(
      `${label}: ${r.status} ${JSON.stringify(r.d)?.slice(0, 300)}`,
    );
  return r.d;
};
const poll = async (read, done, tries = 30) => {
  let value;
  for (let i = 0; i < tries; i++) {
    value = await read();
    if (done(value)) break;
    await new Promise((res) => setTimeout(res, 500));
  }
  return value;
};
/** Mọi bút toán chờ duyệt của một chứng từ (mỗi sổ một bút toán), kèm tổng Nợ và Có. */
const entriesOf = async (type, sourceId, books = 1) => {
  const rows = await poll(
    async () => {
      const list = await call(
        "GET",
        `${JOURNAL}?page=1&pageSize=100&sort=-createdAt&column_filters=${encodeURIComponent(JSON.stringify({ sourceType: [type] }))}`,
      );
      return (list.d?.items ?? []).filter(
        (e) => e.sourceId === sourceId && e.status === "PENDING",
      );
    },
    (v) => v.length >= books,
  );
  const full = await Promise.all(
    rows.map(async (r) => (await call("GET", `${JOURNAL}/${r.id}`)).d),
  );
  const sum = (entry, key) =>
    (entry.lines ?? []).reduce((s, l) => s + Number(l[key] ?? 0), 0);
  return {
    ids: rows.map((r) => r.id),
    balanced:
      full.length > 0 &&
      full.every(
        (e) => sum(e, "debit") > 0 && sum(e, "debit") === sum(e, "credit"),
      ),
    total: full.reduce((s, e) => s + sum(e, "debit"), 0),
  };
};

const { browser, page } = await openBrowser({ email: EMAIL });
page.setDefaultTimeout(10000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("response", (r) => {
  if (r.status() >= 500) errors.push(`${r.status()} ${r.url()}`);
});
const shot = async (name) => {
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(OUT, `${name}.png`) });
};
const go = (path) =>
  page.goto(`${WEB}/${path}`, { waitUntil: "domcontentloaded" });
const button = (name, exact = true) =>
  page.getByRole("button", { name, exact }).filter({ visible: true });
const seen = (loc, timeout = 15000) =>
  loc
    .first()
    .waitFor({ timeout })
    .then(() => true)
    .catch(() => false);
const text = (value) => page.getByText(value).filter({ visible: true });
const noOverflow = () =>
  page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth + 1,
  );
const dark = (on) =>
  page.evaluate((v) => {
    const { classList } = document.documentElement;
    classList.toggle("theme-classic-dark", v);
    classList.toggle("dark", v);
  }, on);

const made = { order: null, opening: null, movement: null, count: null };
const runOf = async () =>
  (await call("GET", `${FA}/runs?period=${PERIOD}`)).d.branches.find(
    (b) => b.branchId === pq.id,
  );
let pq = null;

try {
  const branches = (
    await must("chi nhánh", call("GET", "/api/v2/branches?page=1&pageSize=50"))
  ).items;
  pq = branches.find((b) => b.code === "PQ");
  const dt = branches.find((b) => b.code === "ĐT");
  const me = await must("hồ sơ", call("GET", "/api/v2/auth-sessions/profile"));
  const approverId = me.id ?? me.user?.id;
  const cats = await must("nhóm", call("GET", `${FA}/categories`));
  const cat = (code) => cats.find((c) => c.code === code).id;
  if ((await runOf()).state === "POSTED")
    throw new Error(
      "Kỳ 01/2027 của Phổ Quang đã chốt sẵn, không chạy thử đè lên",
    );

  // A. Đơn mua chung
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Asia/Ho_Chi_Minh",
  });
  made.order = (
    await must(
      "tạo đơn",
      asMaker("POST", ORDERS, {
        orderDate: today,
        branchId: pq.id,
        supplierId: SUPPLIER,
        supplierName: `NCC thử ${tag}`,
        lines: [
          {
            lineType: "ASSET",
            itemName: MACHINE,
            qtyOrdered: 1,
            unitPrice: 48_000_000,
            assetClass: "FIXED_ASSET",
            assetCategoryId: cat("MMTB"),
          },
          {
            lineType: "ASSET",
            itemName: TOOLKIT,
            qtyOrdered: 1,
            unitPrice: 3_600_000,
            assetClass: "TOOL",
            assetCategoryId: cat("DCSC"),
          },
        ],
      }),
    )
  ).id;
  await must(
    "gửi duyệt đơn",
    asMaker("POST", `${ORDERS}/${made.order}/submit`, {
      approverId,
    }),
  );
  const orderNow = async () =>
    (await call("GET", `${ORDERS}/${made.order}`)).d ?? {};
  await go("procurement-orders-erp");
  const waiting = page
    .locator("table tbody tr")
    .filter({ hasText: (await orderNow()).orderNo })
    .first();
  await waiting.waitFor({ timeout: 40000 });
  await waiting.locator("td").nth(1).click({ button: "right" });
  await page
    .getByRole("menuitem", { name: "Duyệt", exact: true })
    .filter({ visible: true })
    .first()
    .click();
  await page
    .getByRole("dialog")
    .last()
    .getByRole("button", { name: /Xác nhận|Duyệt/ })
    .last()
    .click();
  const approved = await poll(orderNow, (o) => o.status === "APPROVED", 16);
  check(
    "A0 người được chọn duyệt đơn bằng menu của dòng",
    approved.status === "APPROVED",
    approved.status,
  );
  await must(
    "phát hành đơn",
    asMaker("POST", `${ORDERS}/${made.order}/issue`, {}),
  );
  const order = await must("đọc đơn", call("GET", `${ORDERS}/${made.order}`));
  await go("procurement-orders-erp");
  const row = page.locator("table tbody tr").filter({ hasText: order.orderNo });
  check(
    "A1 danh sách Đơn mua chung có đơn vừa tạo",
    await seen(row, 40000),
    order.orderNo,
  );
  await shot("01-don-mua-danh-sach");
  await row.first().locator("td").nth(2).click();
  await button("Xác nhận đã nhận").first().waitFor();
  await shot("02-don-mua-chi-tiet");
  await button("Xác nhận đã nhận").first().click();
  await page.getByRole("dialog").getByText("Còn phải nhận").first().waitFor();
  await shot("03-xac-nhan-da-nhan");
  await page
    .getByRole("dialog")
    .last()
    .getByRole("button", { name: "Xác nhận đã nhận" })
    .last()
    .click();
  const assets = await poll(
    async () =>
      (
        await call(
          "GET",
          `${FA}/assets?orderId=${made.order}&page=1&pageSize=10`,
        )
      ).d.items ?? [],
    (v) => v.length === 2,
  );
  check(
    "A2 nhận xong ra hai thẻ nháp",
    assets.length === 2 && assets.every((x) => x.status === "DRAFT"),
    assets.map((x) => x.assetCode).join(", "),
  );
  const machine = assets.find((x) => x.name === MACHINE);
  const toolkit = assets.find((x) => x.name === TOOLKIT);
  check("A3 thẻ hiện ngay trên đơn", await seen(button(machine.assetCode)));
  const receiptEntries = await poll(
    async () =>
      (
        await must(
          "bút toán",
          call(
            "GET",
            `${JOURNAL}?page=1&pageSize=50&sort=-createdAt&column_filters=${encodeURIComponent(JSON.stringify({ sourceType: ["ASSET_RECEIPT"] }))}`,
          ),
        )
      ).items,
    (v) =>
      v.filter((e) => e.description.startsWith(order.orderNo)).length === 2,
  );
  check(
    "A4 bút toán ghi tăng chờ duyệt",
    receiptEntries.filter(
      (e) => e.status === "PENDING" && e.description.startsWith(order.orderNo),
    ).length === 2,
    receiptEntries[0]?.description,
  );
  await shot("04-don-mua-da-nhan");

  // B. Thẻ tài sản
  await button(machine.assetCode).first().click();
  check(
    "B1 bấm mã mở thẻ, bỏ ?open khỏi URL",
    (await seen(button("Đưa vào dùng"), 40000)) &&
      !page.url().includes("open="),
  );
  await shot("05-the-nhap");
  // Dòng nháp trên bảng phía sau cũng có nút cùng tên: lấy nút của drawer
  await button("Đưa vào dùng").last().click();
  const dateBox = page
    .getByLabel("Ngày đưa vào dùng")
    .filter({ visible: true })
    .first();
  await dateBox.waitFor();
  await shot("06-dua-vao-dung");
  await button("Hủy").last().click();
  for (const [asset, code, months] of [
    [machine, "MMTB", 48],
    [toolkit, "DCSC", 24],
  ])
    await must(
      `đưa vào dùng ${asset.assetCode}`,
      call("POST", `${FA}/assets/${asset.id}/put-in-use`, {
        name: asset.name,
        inUseDate: today,
        categoryId: cat(code),
        months,
        holderName: "Nguyễn An",
        location: "Xưởng 1",
        serialNo: null,
        note: null,
        allocations:
          asset === machine
            ? [
                { branchId: pq.id, percent: 70 },
                { branchId: dt.id, percent: 30 },
              ]
            : [],
      }),
    );
  made.opening =
    (
      await must(
        "đầu kỳ",
        call("POST", `${FA}/opening`, {
          name: LIFT,
          assetCode: null,
          categoryId: cat("MMTB"),
          branchId: pq.id,
          invoiceFlag: 0,
          originalCost: 60_000_000,
          months: 60,
          openingMonths: 12,
          openingAccumulated: 12_000_000,
          inUseDate: "2026-01-01",
          holderName: null,
          location: null,
        }),
      )
    )?.id ??
    (
      await call(
        "GET",
        `${FA}/assets?search=${encodeURIComponent(LIFT)}&page=1&pageSize=5`,
      )
    ).d.items[0].id;
  await go("fixed-assets-finance");
  check(
    "B2 sổ tài sản có đủ ba thẻ",
    (await seen(text(MACHINE), 40000)) &&
      (await seen(text(LIFT))) &&
      (await seen(text(TOOLKIT))),
  );
  await shot("07-so-tai-san");
  await dark(true);
  await shot("07-so-tai-san-toi");
  await dark(false);
  await button("Nhập đầu kỳ").first().click();
  check("B3 màn nhập đầu kỳ mở được", await seen(text("Nhập tài sản đầu kỳ")));
  await shot("08-nhap-dau-ky");
  await go(`fixed-assets-finance?open=${machine.id}`);
  check(
    "B4 thẻ đang dùng: chi phí chia hai chi nhánh",
    (await seen(text("Các tháng đã trích"), 40000)) &&
      (await seen(text("Đào Trí"))),
  );
  await shot("09-the-dang-dung");

  // C. Tính hằng tháng
  await go("fixed-assets-finance?tab=run");
  const pqRow = page
    .locator("table tbody tr")
    .filter({ hasText: "Phổ Quang" })
    .first();
  check(
    "C1 tháng 01/2027 chờ chốt",
    await seen(pqRow.getByText("Chờ chốt"), 40000),
  );
  await shot("10-tinh-hang-thang");
  const both = await Promise.all(
    [1, 2].map(() =>
      call("POST", `${FA}/runs`, { period: PERIOD, branchId: pq.id }),
    ),
  );
  check(
    "C2 hai người chốt cùng lúc: một thành công, một bị từ chối",
    both.filter((r) => r.ok).length === 1 && both.every((r) => r.status < 500),
    both.map((r) => r.status).join(", "),
  );
  const posted = await runOf();
  const first = await entriesOf("ASSET_DEPRECIATION", posted.runId, 2);
  check(
    "C3 mỗi sổ một bút toán, Nợ bằng Có, tổng gồm phần chuyển qua 1388",
    first.balanced && first.total === posted.totalAmount + 300_000,
    `${first.ids.length} bút toán, ${first.total}`,
  );
  await page.reload({ waitUntil: "domcontentloaded" });
  await pqRow.getByRole("button", { name: "Bỏ chốt" }).click();
  await page.getByPlaceholder("Nhập lý do").fill("Chạy thử");
  await shot("11-bo-chot");
  await button("Xác nhận").last().click();
  check("C4 bỏ chốt trên màn hình", await seen(pqRow.getByText("Chờ chốt")));
  await pqRow.getByRole("button", { name: "Chốt", exact: true }).click();
  await text(/Chốt tháng 01\/2027/)
    .first()
    .waitFor();
  await shot("12-xac-nhan-chot");
  await page
    .getByRole("dialog")
    .last()
    .getByRole("button", { name: "Chốt", exact: true })
    .click();
  check("C5 chốt lại trên màn hình", await seen(pqRow.getByText("Đã chốt")));
  await shot("13-da-chot");
  const again = await runOf();
  const second = await entriesOf("ASSET_DEPRECIATION", again.runId, 2);
  const oldEntry = await poll(
    async () => (await call("GET", `${JOURNAL}/${first.ids[0]}`)).d,
    (e) => e?.status !== "PENDING",
    10,
  );
  check(
    "C6 chốt lại ra bút toán mới, bút toán cũ không còn chờ duyệt",
    second.balanced &&
      !second.ids.includes(first.ids[0]) &&
      oldEntry?.status !== "PENDING",
    oldEntry?.status ?? "đã bỏ",
  );
  const detail = await must("thẻ", call("GET", `${FA}/assets/${machine.id}`));
  check(
    "C7 thẻ máy trích đúng 48 triệu / 48 tháng",
    detail.accumulated === 1_000_000,
    detail.accumulated,
  );

  // Chi phí Garage
  await go("garage-opex");
  const dep = page
    .getByTestId("opex-depreciation")
    .filter({ visible: true })
    .first();
  check(
    "C8 chi phí Garage hiện khấu hao từ sổ tài sản",
    (await seen(dep, 40000)) &&
      (
        await poll(
          () => dep.innerText(),
          (v) => /1\.850\.000/.test(v),
          20,
        )
      ).includes("1.850.000"),
    await dep.innerText(),
  );
  await dep.click();
  await text("01/2027").first().waitFor();
  await shot("14-chi-phi-garage");

  // D. Biến động, kiểm kê, báo cáo (phải bỏ chốt trước, phiếu không lập được trong tháng đã chốt)
  await go("fixed-assets-finance?tab=report");
  check(
    "D1 báo cáo có tăng giảm và đối chiếu sổ cái",
    (await seen(text("Tăng giảm trong kỳ"), 40000)) &&
      (await seen(text("Đối chiếu sổ cái"))),
  );
  await shot("15-bao-cao");
  await must(
    "bỏ chốt",
    call("POST", `${FA}/runs/${again.runId}/reopen`, {
      reason: "Dọn chạy thử",
    }),
  );
  await go(`fixed-assets-finance?open=${machine.id}`);
  await text("Các tháng đã trích").first().waitFor({ timeout: 40000 });
  await page
    .getByRole("button", { name: /thao tác/i })
    .filter({ visible: true })
    .last()
    .click();
  await text("Điều chuyển, đổi người giữ").first().click();
  await page
    .getByLabel("Người giữ")
    .filter({ visible: true })
    .last()
    .fill("Trần Bình");
  await page
    .getByLabel("Lý do")
    .filter({ visible: true })
    .last()
    .fill("Đổi người giữ");
  await shot("16-dieu-chuyen");
  await button("Lập phiếu").click();
  const mv = await poll(
    async () =>
      (
        (await call("GET", `${FA}/movements?page=1&pageSize=50`)).d.items ?? []
      ).find((m) => m.assetId === machine.id && m.status === "POSTED"),
    Boolean,
  );
  made.movement = mv?.id ?? null;
  check(
    "D2 lập phiếu đổi người giữ trên thẻ",
    Boolean(mv) &&
      (await call("GET", `${FA}/assets/${machine.id}`)).d.holderName ===
        "Trần Bình",
    mv?.movementNo,
  );
  await go("fixed-assets-finance?tab=movements");
  check("D3 tab Biến động có phiếu", await seen(text(mv.movementNo), 40000));
  await shot("17-bien-dong");
  await must(
    "hủy phiếu",
    call("POST", `${FA}/movements/${mv.id}/cancel`, { reason: "Chạy thử" }),
  );
  made.movement = null;
  const moved = await must(
    "điều chuyển",
    call("POST", `${FA}/assets/${made.opening}/movements`, {
      movementType: "TRANSFER",
      movementDate: "2027-01-10",
      reason: "Sang Đào Trí",
      toBranchId: dt.id,
      holderName: null,
      location: null,
    }),
  );
  made.movement = moved.id;
  const transfer = await entriesOf("ASSET_MOVEMENT", moved.id);
  check(
    "D4 chuyển sang Đào Trí sinh bút toán cân",
    transfer.balanced,
    transfer.total,
  );
  await must(
    "hủy điều chuyển",
    call("POST", `${FA}/movements/${moved.id}/cancel`, { reason: "Chạy thử" }),
  );
  made.movement = null;
  check(
    "D5 hủy phiếu trả thẻ về Phổ Quang",
    (await call("GET", `${FA}/assets/${made.opening}`)).d.branchId === pq.id,
  );

  await go("fixed-assets-finance?tab=counts&branch=PQ01");
  await button("Lập biên bản").first().click();
  await shot("18-lap-kiem-ke");
  await page
    .getByRole("dialog")
    .last()
    .getByRole("button", { name: "Lập biên bản" })
    .click();
  check(
    "D6 trang khóa chi nhánh lập được biên bản kiểm kê",
    await seen(text("Danh sách tài sản")),
  );
  made.count = (await call("GET", `${FA}/counts`)).d[0]?.id ?? null;
  await shot("19-kiem-ke");
  await go("fixed-assets-finance?tab=categories");
  check("D7 tab Nhóm tài sản", await seen(text("Máy móc, thiết bị"), 40000));
  await shot("20-nhom");

  // Điện thoại
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [name, path, ready] of [
    ["m1-so", "fixed-assets-finance", MACHINE],
    ["m2-tinh-thang", "fixed-assets-finance?tab=run", "Phổ Quang"],
    ["m3-the", `fixed-assets-finance?open=${machine.id}`, "Các tháng đã trích"],
    ["m4-don", "procurement-orders-erp", order.orderNo],
  ]) {
    await go(path);
    const ok = await seen(text(ready), 40000);
    check(`E ${name} vừa màn hình 390px`, ok && (await noOverflow()));
    await shot(name);
  }
  check(
    "F không có lỗi trang hay lỗi 500",
    errors.length === 0,
    errors.slice(0, 2).join(" | "),
  );
} catch (error) {
  check("chạy hết kịch bản", false, error.message);
  await shot("loi").catch(() => {});
} finally {
  const tidy = async (
    label,
    path,
    method = "POST",
    body = { reason: "Dọn chạy thử" },
    by = call,
  ) => {
    const r = await by(method, path, body);
    if (!r.ok)
      check(
        `dọn: ${label}`,
        false,
        `${r.status} ${JSON.stringify(r.d)?.slice(0, 200)}`,
      );
  };
  if (made.movement)
    await tidy("phiếu", `${FA}/movements/${made.movement}/cancel`);
  if (made.count)
    await tidy("kiểm kê", `${FA}/counts/${made.count}`, "DELETE", undefined);
  if (pq) {
    const run = await runOf();
    if (run?.runId) await tidy("kỳ", `${FA}/runs/${run.runId}/reopen`);
  }
  if (made.opening)
    await tidy("đầu kỳ", `${FA}/assets/${made.opening}`, "DELETE", undefined);
  if (made.order) {
    const own =
      (
        await call(
          "GET",
          `${FA}/assets?orderId=${made.order}&page=1&pageSize=10`,
        )
      ).d.items ?? [];
    for (const x of own)
      if (x.status === "IN_USE")
        await tidy(
          "trả thẻ về nháp",
          `${FA}/assets/${x.id}/back-to-draft`,
          "POST",
          {},
        );
    const o = (await call("GET", `${ORDERS}/${made.order}`)).d;
    for (const acc of (o.acceptances ?? []).filter((x) => !x.isVoided))
      await tidy(
        "hủy nhận",
        `${ORDERS}/${made.order}/acceptances/${acc.id}/void`,
      );
    if (o.status === "PENDING_APPROVAL")
      await asMaker("POST", `${ORDERS}/${made.order}/recall`, {});
    if (["DRAFT", "PENDING_APPROVAL"].includes(o.status))
      await tidy(
        "xóa đơn",
        `${ORDERS}/${made.order}`,
        "DELETE",
        undefined,
        asMaker,
      );
    else
      await tidy(
        "hủy đơn",
        `${ORDERS}/${made.order}/cancel`,
        "POST",
        { reason: "Dọn chạy thử" },
        asMaker,
      );
    const left =
      (await call("GET", `${FA}/assets?search=${tag}&page=1&pageSize=10`)).d
        .items ?? [];
    check("Z dọn sạch thẻ thử", left.length === 0, left.length);
  }
  await browser.close();
  console.log(state.failed ? `FAIL ${state.failed}` : "TẤT CẢ ĐẠT");
  process.exit(state.failed ? 1 : 0);
}
