// E2E tách tài khoản theo chi nhánh và hóa đơn (/settings-accounts) và nhóm hàng (/garage-items).
// Có ghi DB: chi nhánh, tài khoản, nhóm hàng tạm tiền tố E2ED, cuối bài tắt tách và xóa mềm.
// Không bật tách trên tài khoản thật. Chỉ dev/demo. Chạy: bun run e2e:account-dimensions
import {
  SHOTS,
  WEB,
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";

const COA = "/api/v2/chart-of-accounts-management";
const BR = "/api/v2/branches";
const GROUPS = "/api/v2/items-garage/groups";
const stamp = Date.now().toString().slice(-6);
const parentCode = `E2ED${stamp}`;
const leafCode = `${parentCode}1`;
const groupCode = `E2ED-${stamp}`;

requireEnv();
const { state, check } = makeChecker();
const call = apiCall(
  await apiLogin(process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com"),
);
const options = async () => (await call("GET", `${COA}/options`)).body.items;

// Dữ liệu nền qua API: chi nhánh tạm có mã số, cây tài khoản tạm 1 mẹ 1 lá
const branches = (await call("GET", `${BR}?page=1&pageSize=500`)).body.items;
const taken = new Set(branches.map((b) => b.branchNo).filter(Boolean));
const branchNo = ["97", "96", "95", "94"].find((no) => !taken.has(no));
const branch = (
  await call("POST", BR, {
    code: parentCode,
    name: `Chi nhánh thử ${stamp}`,
    branchNo,
  })
).body?.data;
const parent = (
  await call("POST", COA, {
    accountCode: parentCode,
    accountName: "Tài khoản mẹ thử E2E",
  })
).body?.data;
const leaf = (
  await call("POST", COA, {
    accountCode: leafCode,
    accountName: "Tài khoản lá thử E2E",
    parentId: parent?.id,
  })
).body?.data;
check("A1 dựng chi nhánh và cây tài khoản tạm", Boolean(branch && leaf));

const { browser, page } = await openBrowser();
const field = (label) => page.getByLabel(label, { exact: true }).last();
const button = (name) => page.getByRole("button", { name, exact: true }).last();
const openAccounts = async (keyword) => {
  await page.goto(`${WEB}/settings-accounts`, {
    waitUntil: "domcontentloaded",
  });
  await page.locator("table tbody tr").first().waitFor({ timeout: 30000 });
  await page.locator("input[placeholder^='Tìm kiếm']").first().fill(keyword);
  await page.waitForTimeout(1500);
};
const rowOf = (value) =>
  page.locator("table tbody tr").filter({ hasText: value }).first();

const openDetail = async (value) => {
  await rowOf(value).hover();
  const direct = rowOf(value).getByRole("button", {
    name: "Xem chi tiết",
    exact: true,
  });
  if (await direct.count()) return direct.first().click();
  await rowOf(value).getByRole("button").last().click();
  await page.getByText("Xem chi tiết", { exact: true }).last().click();
};

try {
  // B. Bật công tắc tách trên tài khoản mẹ
  await openAccounts(parentCode);
  await openDetail(parentCode);
  await page
    .getByText("Chi tiết tài khoản")
    .first()
    .waitFor({ timeout: 10000 });
  check(
    "B1 chưa bật tách thì chưa có nút sinh tài khoản con",
    (await page.getByRole("button", { name: "Sinh tài khoản con" }).count()) ===
      0,
  );
  await page
    .getByRole("button", { name: "Chuyển sang chế độ chỉnh sửa" })
    .click();
  await field("Tách theo chi nhánh và hóa đơn").click();
  await button("Lưu").click();
  await page.waitForTimeout(1500);
  const saved = (await call("GET", `${COA}/${parent.id}`)).body.data;
  check("B2 lưu công tắc tách", saved?.isSplit === true);

  // C. Sinh tài khoản con: còn chi nhánh thật chưa có mã số thì API báo rõ
  await openAccounts(parentCode);
  await openDetail(parentCode);
  await button("Sinh tài khoản con").waitFor({ timeout: 10000 });
  await button("Sinh tài khoản con").click();
  const response = page.waitForResponse(
    (r) =>
      r.url().includes("/generate-children") && r.request().method() === "POST",
  );
  await button("Sinh tài khoản").click();
  const generated = await response;
  const body = await generated.json();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: SHOTS + "account-dimensions-generate.png" });
  const unnumbered = branches.filter(
    (b) => b.isActive !== false && !b.branchNo,
  );
  if (unnumbered.length) {
    const message = [body.message].flat().join("; ");
    check(
      "C1 chi nhánh thật chưa có mã số: 400 và hiện lý do",
      generated.status() === 400 && (await page.getByText(message).count()) > 0,
      message,
    );
    // Sinh riêng cho chi nhánh tạm để kiểm phần hiển thị
    const viaApi = await call("POST", `${COA}/${parent.id}/generate-children`, {
      branchIds: [branch.id],
    });
    check(
      "C2 sinh con cho chi nhánh tạm",
      viaApi.body?.extraData?.created === 2,
    );
  } else {
    check(
      "C1 sinh tài khoản con trên giao diện",
      generated.status() === 201 || generated.status() === 200,
      generated.status(),
    );
  }

  // D. Bảng và drawer của tài khoản con
  const childCode = `${leafCode}${branchNo}1`;
  await openAccounts(childCode);
  // Cột chi nhánh và hóa đơn nằm ở chế độ xem "Tất cả cột".
  // Nút chế độ xem ở header trang (x > 900), khác mục "Tổng quan" ở sidebar.
  const viewBtns = page.locator("button", { hasText: "Tổng quan" });
  for (let i = 0; i < (await viewBtns.count()); i++) {
    const box = await viewBtns.nth(i).boundingBox();
    if (box && box.x > 900 && box.y < 120) {
      await viewBtns.nth(i).click();
      break;
    }
  }
  await page
    .locator("[data-radix-popper-content-wrapper]")
    .getByText("Tất cả cột", { exact: true })
    .first()
    .click();
  await page.keyboard.press("Escape");
  await page.waitForTimeout(1500);
  check(
    "D1 bảng có tài khoản con mã <gốc><XX><Y>",
    (await rowOf(childCode).count()) > 0,
  );
  const rowText =
    (await rowOf(childCode)
      .innerText()
      .catch(() => "")) ?? "";
  check(
    "D2 dòng con hiện chi nhánh và Có hóa đơn",
    rowText.includes(`Chi nhánh thử ${stamp}`) &&
      rowText.includes("Có hóa đơn"),
    rowText.replace(/\s+/g, " "),
  );
  await openDetail(childCode);
  await page
    .getByText("Chi tiết tài khoản")
    .first()
    .waitFor({ timeout: 10000 });
  await page
    .getByRole("button", { name: "Chuyển sang chế độ chỉnh sửa" })
    .click();
  check(
    "D3 tài khoản con khóa mã và công tắc tách",
    (await field("Số tài khoản").isDisabled()) &&
      (await field("Tách theo chi nhánh và hóa đơn").isDisabled()),
  );
  await page.screenshot({ path: SHOTS + "account-dimensions-child.png" });

  // E. Tab nhóm hàng: tạo nhóm gắn tài khoản kho
  await page.goto(`${WEB}/garage-items?tab=groups`, {
    waitUntil: "domcontentloaded",
  });
  await button("Thêm nhóm hàng").waitFor({ timeout: 30000 });
  await button("Thêm nhóm hàng").click();
  await field("Mã nhóm").fill(groupCode);
  await field("Tên nhóm").fill("Nhóm hàng thử E2E");
  await field("TK hàng tồn kho").click();
  await page.keyboard.type(parentCode);
  const accountOption = page
    .getByRole("option", { name: new RegExp(`^${parentCode} — `) })
    .first();
  await accountOption.waitFor({ timeout: 10000 });
  await accountOption.click();
  await button("Lưu").click();
  await page.waitForTimeout(1500);
  const groups = (await call("GET", `${GROUPS}?page=1&pageSize=200`)).body
    .items;
  const group = groups.find((g) => g.groupCode === groupCode);
  check(
    "E1 tạo nhóm hàng có tài khoản kho",
    group?.inventoryAccountId === parent.id,
    JSON.stringify(group ?? null),
  );
  check(
    "E2 bảng nhóm hàng hiện nhóm mới",
    (await rowOf(groupCode).count()) > 0,
  );
  await page.screenshot({ path: SHOTS + "account-dimensions-groups.png" });
} catch (e) {
  state.failed++;
  console.log("FAIL  lỗi kịch bản —", e.message);
  await page
    .screenshot({ path: SHOTS + "account-dimensions-error.png" })
    .catch(() => {});
} finally {
  const groups = (await call("GET", `${GROUPS}?page=1&pageSize=200`)).body
    .items;
  for (const g of groups.filter((x) => x.groupCode === groupCode)) {
    await call("DELETE", `${GROUPS}/${g.id}`);
  }
  if (parent?.id) {
    await call("PATCH", `${COA}/${parent.id}`, { isSplit: false });
    const all = await options();
    for (const c of all.filter((a) => a.baseAccountId === leaf?.id)) {
      await call("DELETE", `${COA}/${c.id}`);
    }
    if (leaf?.id) await call("DELETE", `${COA}/${leaf.id}`);
    await call("DELETE", `${COA}/${parent.id}`);
  }
  if (branch?.id) await call("DELETE", `${BR}/${branch.id}`);
  const left = (await options()).filter((a) =>
    a.accountCode.startsWith(parentCode),
  );
  check("Z1 dọn sạch dữ liệu thử", left.length === 0, left.length);
  await browser.close();
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nTất cả PASS");
process.exit(state.failed ? 1 : 0);
