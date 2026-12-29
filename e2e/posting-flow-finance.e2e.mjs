// E2E hạch toán V2: sync → sync lại → sửa → duyệt/hủy → từ chối → xóa → hạch toán tay → giao diện.
// Có ghi DB (bút toán V2 từ 4 hóa đơn và 1 dòng tiền). Chỉ staging/dev.
// Chạy: bun run e2e:posting-flow-finance
// Id bút toán đã tạo ghi ra e2e/.artifacts/posting-flow-entries.json để dọn.
import { randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";
import {
  SHOTS,
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";

const JOURNAL = "/api/v2/journal-entries-finance";
const FLOW = "/api/v2/posting-flow-finance";
const CASHFLOW = "/api/v2/cashflow-vouchers-management";
const stamp = `E2E-PF-${Date.now()}`;
const created = new Set();

requireEnv();
const { state, check } = makeChecker();
const call = apiCall(await apiLogin());
/** Lệnh ghi của flow: mỗi lần gửi một khóa chống ghi trùng mới. */
const command = (path, body) =>
  call("POST", `${FLOW}/${path}`, body, { "Idempotency-Key": randomUUID() });

/** Nhật ký xếp theo ngày hạch toán, bút toán của hóa đơn cũ nằm sâu nên đọc hết các trang */
const entries = async () => {
  const all = [];
  for (let pageNo = 1; pageNo <= 100; pageNo++) {
    const { body } = await call(
      "GET",
      `${JOURNAL}?page=${pageNo}&pageSize=200`,
    );
    const items = body.items ?? [];
    all.push(...items);
    if (items.length < 200) break;
  }
  return all;
};
const entryOf = async (sourceId) =>
  (await entries()).find((e) => e.sourceId === sourceId);
const remember = (list) => list.forEach((e) => e && created.add(e.id));

// Hóa đơn mới nhất thường đã hạch toán, nên lật tối đa 40 trang để tìm đủ 4 cái.
// Lấy hóa đơn đầu ra: đầu vào chưa phân loại chi phí thì vướng tài khoản tạm, không duyệt được
const invoiceIds = [];
// Bỏ hóa đơn từng có bút toán (kể cả bị từ chối, đã hủy) để chạy lại nhiều lần vẫn đúng
const taken = new Set((await entries()).map((e) => e.sourceId));
for (let pageNo = 1; pageNo <= 40 && invoiceIds.length < 4; pageNo++) {
  const list = await call("GET", `/api/v2/invoices?page=${pageNo}&pageSize=50`);
  const items = list.body.items ?? [];
  if (!items.length) break;
  invoiceIds.push(
    ...items
      .filter(
        (i) =>
          !taken.has(i.id) &&
          i.direction === "OUT" &&
          i.postingStatus === "UNPOSTED" &&
          Number(i.totalAmount) > 0,
      )
      .slice(0, 4 - invoiceIds.length)
      .map((i) => i.id),
  );
}
check("A1 có 4 hóa đơn chưa hạch toán", invoiceIds.length === 4);
// Danh sách rỗng thì sync sẽ quét mọi hóa đơn, nên dừng luôn
if (invoiceIds.length < 4) process.exit(1);

const syncBody = {
  scope: "INVOICE",
  dateFrom: "2000-01-01",
  dateTo: "2099-12-31",
  ids: invoiceIds,
};
const first = await command("sync", syncBody);
check(
  "A2 sync tạo 4 bút toán",
  first.body.data?.created === 4,
  JSON.stringify(first.body),
);
const second = await command("sync", syncBody);
check(
  "A3 sync lại không nhân đôi",
  second.body.data?.created === 0 && second.body.data?.unchanged === 4,
  JSON.stringify(second.body.data),
);
let mine = (await entries()).filter((e) => invoiceIds.includes(e.sourceId));
remember(mine);
check(
  "A4 đủ 4 bút toán chờ duyệt, chưa có số",
  mine.length === 4 && mine.every((e) => e.status === "PENDING" && !e.entryNo),
);

const clean = mine.filter(
  (e) => !e.warnings.some((w) => w !== "FALLBACK_RULE"),
);
check("A5 có ít nhất 2 bút toán không vướng tài khoản tạm", clean.length >= 2);
const [apiEntry, uiEntry] = clean;
const [rejectEntry, deleteEntry] = mine.filter(
  (e) => e !== apiEntry && e !== uiEntry,
);

const patched = await call("PATCH", `${JOURNAL}/${apiEntry.id}`, {
  description: `${stamp} API`,
});
check(
  "B1 sửa bút toán chờ duyệt, đánh dấu sửa tay",
  patched.body.data?.manuallyEdited === true,
  patched.status,
);
const approved = await command("approve", { ids: [apiEntry.id] });
check(
  "B2 duyệt cấp số NKC",
  approved.body.data?.[0]?.entryNo?.startsWith("NKC-"),
  JSON.stringify(approved.body.data),
);
const locked = await call("PATCH", `${JOURNAL}/${apiEntry.id}`, {
  description: "x",
});
check("B3 bút toán đã ghi sổ không sửa được", locked.status >= 400);
const cancelled = await command(`cancel/${apiEntry.id}`, {
  note: stamp,
});
check("B4 hủy bút toán đã ghi sổ", cancelled.status < 300, cancelled.status);

const rejected = await command(`reject/${rejectEntry.id}`, {
  note: stamp,
});
check("C1 từ chối bút toán", rejected.status < 300, rejected.status);
const third = await command("sync", {
  ...syncBody,
  ids: [rejectEntry.sourceId],
});
check(
  "C2 sync không dựng lại bút toán bị từ chối",
  third.body.data?.created === 0 && third.body.data?.skippedRejected === 1,
  JSON.stringify(third.body.data),
);
const removed = await call("DELETE", `${JOURNAL}/${deleteEntry.id}`);
check("C3 xóa bút toán chờ duyệt", removed.status < 300, removed.status);

// Hạch toán tay một dòng tiền chưa có bút toán
const flows = (await call("GET", `${CASHFLOW}?page=1&pageSize=20`)).body.items;
const accounts = (
  await call("GET", "/api/v2/chart-of-accounts-management/options")
).body.items;
// Tài khoản tiền đã tách theo chi nhánh và sổ, chỉ tài khoản con (không còn cấp dưới) mới ghi được
const leafId = (prefix) => {
  const codes = accounts.map((a) => a.accountCode);
  return accounts.find(
    (a) =>
      a.accountCode.startsWith(prefix) &&
      !codes.some((c) => c !== a.accountCode && c.startsWith(a.accountCode)),
  )?.id;
};
const flow = flows.find((f) => f.postingStatus !== "POSTED") ?? flows[0];
const amount = 1000;
const posted = await call("POST", `${CASHFLOW}/${flow.id}/post`, {
  description: stamp,
  lines: [
    { accountId: leafId("1111"), debit: amount, credit: 0 },
    { accountId: leafId("1121"), debit: 0, credit: amount },
  ],
});
const manual = await entryOf(flow.id);
remember([manual]);
check(
  "D1 hạch toán tay tạo bút toán chờ duyệt",
  posted.status < 300 && manual?.status === "PENDING",
  JSON.stringify(posted.body),
);
const unposted = await call("POST", `${CASHFLOW}/${flow.id}/unpost`);
check(
  "D2 gỡ hạch toán khi còn chờ duyệt",
  unposted.status < 300 && !(await entryOf(flow.id)),
  unposted.status,
);

await call("PATCH", `${JOURNAL}/${uiEntry.id}`, {
  description: `${stamp} UI`,
});
const { browser, page } = await openBrowser();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const button = (name) => page.getByRole("button", { name, exact: true }).last();
const openJournal = async (tab) => {
  await page.goto(`${WEB}/journal-entries-finance`, {
    waitUntil: "domcontentloaded",
  });
  if (tab) await page.getByText(tab, { exact: true }).first().click();
  const box = page.locator("input[placeholder^='Tìm kiếm']:visible").first();
  await box.fill(stamp);
  await page.waitForTimeout(2000);
};
// Drawer mở bằng nút xem trên dòng (đã lọc theo mã lần chạy)
const openDetail = async () => {
  const row = page
    .locator("table tbody tr:visible")
    .filter({ hasText: stamp })
    .first();
  await row.hover();
  await row
    .getByRole("button", { name: /Xem chi tiết|Chi tiết/ })
    .first()
    .click();
  await page
    .getByText("Chi tiết bút toán", { exact: true })
    .first()
    .waitFor({ timeout: 10000 });
  await page.waitForTimeout(1200);
};

try {
  await openJournal();
  await page.screenshot({ path: SHOTS + "pf-pending.png" });
  await openDetail();
  await page.screenshot({ path: SHOTS + "pf-drawer.png" });
  await page
    .getByRole("button", { name: "Chuyển sang chế độ chỉnh sửa" })
    .click();
  // Ô diễn giải đầu bút toán (các dòng cũng có ô cùng nhãn nên chọn theo giá trị)
  await page.locator(`input[value="${stamp} UI"]`).fill(`${stamp} UI đã sửa`);
  await button("Lưu").click();
  await page.waitForTimeout(1500);
  const edited = (await call("GET", `${JOURNAL}/${uiEntry.id}`)).body.data;
  check("E1 sửa trên drawer", edited.description === `${stamp} UI đã sửa`);

  await button("Duyệt").click();
  await page.waitForTimeout(600);
  await button("Duyệt").click();
  await page.waitForTimeout(2000);
  const after = (await call("GET", `${JOURNAL}/${uiEntry.id}`)).body.data;
  check("E2 duyệt trên giao diện", after.status === "POSTED", after.status);

  await openJournal("Đã ghi sổ");
  await page.screenshot({ path: SHOTS + "pf-posted.png" });
  await openDetail();
  await button("Hủy bút toán").click();
  await page.getByPlaceholder("Lý do").fill(stamp);
  await button("Xác nhận").click();
  await page.waitForTimeout(2000);
  const done = (await call("GET", `${JOURNAL}/${uiEntry.id}`)).body.data;
  check("E3 hủy trên giao diện", done.status === "CANCELLED", done.status);

  await openJournal();
  await button("Tạo bút toán").click();
  await page
    .getByText("Tạo bút toán chờ duyệt", { exact: true })
    .waitFor({ timeout: 10000 });
  await page.screenshot({ path: SHOTS + "pf-sync-modal.png" });
  check("E4 mở được modal tạo bút toán", true);

  await page.goto(`${WEB}/posting-rules-finance`, {
    waitUntil: "domcontentloaded",
  });
  const rule = page.locator("table tbody tr:visible").first();
  await rule.waitFor({ timeout: 30000 });
  await page.screenshot({ path: SHOTS + "pf-rules.png" });
  await rule.hover();
  await rule
    .getByRole("button", { name: /Xem chi tiết|Chi tiết/ })
    .first()
    .click();
  await page
    .getByText("Chi tiết quy tắc", { exact: true })
    .first()
    .waitFor({ timeout: 10000 });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: SHOTS + "pf-rule-drawer.png" });
  check("F1 bảng và drawer quy tắc hiển thị", true);
  check("F2 không có lỗi JavaScript", errors.length === 0, errors.join("; "));
} catch (e) {
  state.failed++;
  console.log("FAIL  lỗi kịch bản —", e.message);
  await page.screenshot({ path: SHOTS + "pf-error.png" }).catch(() => {});
} finally {
  mine = (await entries()).filter((e) => invoiceIds.includes(e.sourceId));
  remember(mine);
  writeFileSync(
    SHOTS + "posting-flow-entries.json",
    JSON.stringify([...created]),
  );
  await browser.close();
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTất cả PASS");
process.exit(state.failed ? 1 : 0);
