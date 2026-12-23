// E2E kèm ảnh hướng dẫn: Báo cáo tài chính V2 (cân đối phát sinh, B02, B01) theo TT200/TT133,
// chế độ kế toán ở hồ sơ công ty và số chi nhánh bắt buộc (plan financial-statements-v2, mục 4.1.2, KINDU-5981).
// CHỈ ĐỌC: không lưu gì vào DB (drawer hồ sơ công ty và chi nhánh chỉ mở rồi đóng).
// Ảnh: e2e/.artifacts/financial-statements-guide/NN-<tên>.png, kèm summary.json và HUONG-DAN-BAO-CAO-TAI-CHINH.md (gitignore).
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin), E2E_FS_YEAR (mặc định năm nay).
// Chạy: bun run e2e:financial-statements-guide
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { resolveWebUrl } from "./e2e-ports.mjs";
import { rebuildGuideMdOnly, shotFileName, writeGuideMd } from "./guide-md.mjs";

const WEB = resolveWebUrl();
const DIR = new URL("./.artifacts/financial-statements-guide/", import.meta.url)
  .pathname;
mkdirSync(DIR, { recursive: true });
const MD_FILE = "HUONG-DAN-BAO-CAO-TAI-CHINH.md";
const DOC = {
  title: "Hướng dẫn: Báo cáo tài chính V2 (TT200 / TT133)",
  intro: [
    "Trang **Kế toán › Báo cáo tài chính (v2)** có 3 tab, cùng một bộ lọc:",
    "",
    "| Tab | Mẫu TT200 | Mẫu TT133 | Số liệu |",
    "|---|---|---|---|",
    "| Cân đối phát sinh | | | Dư đầu kỳ, phát sinh Nợ/Có, dư cuối kỳ theo TK gốc; bấm TK đã tách để xem TK con theo chi nhánh và sổ |",
    "| Kết quả kinh doanh | B02-DN | B02-DNN (mặc định) | Phát sinh từng tháng của nhóm TK 5–8 |",
    "| Cân đối kế toán | B01-DN | B01-DNN (mặc định) | Số dư đầu năm và cuối từng tháng; tài sản phải bằng nguồn vốn |",
    "",
    "| Bộ lọc | Ý nghĩa |",
    "|---|---|",
    "| Năm, Kỳ | Kỳ chỉ có ở tab Cân đối phát sinh (cả năm hoặc một tháng) |",
    "| Sổ | Sổ tài chính = TK con đuôi `1`, Sổ quản trị = đuôi `0`, hoặc cả hai |",
    "| Chế độ | Theo **Hồ sơ công ty** (mặc định TT133); đổi ở đây chỉ để xem tạm |",
    "| Gồm bút toán chờ duyệt | Tắt: chỉ bút toán đã ghi sổ. Bật: xem trước cả bút toán chờ duyệt |",
    "",
    "Chi nhánh theo chi nhánh đang chọn ở thanh trên cùng; bỏ chọn là toàn công ty.",
  ],
  notes: [
    "- Số liệu chỉ lấy từ bút toán V2 (Nhật ký chung v2).",
    "- Công nợ 131/331 trình bày theo số dư ròng của TK, chưa tách theo từng đối tượng.",
    "- Chưa kết chuyển 911: lợi nhuận chưa phân phối trên B01 cộng thẳng từ nhóm TK 5–9.",
    "- Dòng **Chưa phân loại** khác 0 nghĩa là có TK chưa gắn vào chỉ tiêu nào (ví dụ TK tạm `T0003` “Chờ xử lý - Hóa đơn mua hàng”; trên demo hiện có 59 hóa đơn mua chưa phân loại). Phân loại hóa đơn và đồng bộ lại hạch toán thì dòng này về 0.",
    "- Số dư đầu kỳ khi bắt đầu dùng hệ thống nhập bằng bút toán số dư đầu kỳ (API `POST /api/v2/financial-statements-finance/opening-balances`, chờ duyệt như bút toán thường).",
  ],
};
const metaOf = (guide) =>
  `Ảnh chụp tự động ngày ${new Date().toISOString().slice(0, 10)} trên DB demo; ${guide.length} ảnh.`;
if (
  rebuildGuideMdOnly(DIR, MD_FILE, (guide) => ({ ...DOC, meta: metaOf(guide) }))
)
  process.exit(0);

const PASSWORD = process.env.E2E_PASSWORD;
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
const YEAR = process.env.E2E_FS_YEAR ?? String(new Date().getFullYear());
if (!PASSWORD) {
  console.error("Thiếu E2E_PASSWORD.");
  process.exit(2);
}

const results = [];
const guide = [];
const check = (step, pass, detail = "") => {
  results.push({ step, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? " — " + String(detail).slice(0, 200) : ""}`,
  );
};
let shotNo = 0;
const shot = async (page, section, title, caption, why) => {
  shotNo += 1;
  const file = shotFileName(shotNo, title);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${DIR}${file}` });
  guide.push({
    no: shotNo,
    section,
    title,
    caption,
    file,
    ...(why ? { why } : {}),
  });
};
async function step(name, page, fn) {
  try {
    await fn();
  } catch (err) {
    await page
      .screenshot({ path: `${DIR}fail-${results.length}.png` })
      .catch(() => {});
    check(name, false, err instanceof Error ? err.message : err);
  }
}

const browser = await chromium.launch({
  executablePath: CHROME,
  args: ["--no-sandbox"],
});
const uiLogin = async (context) => {
  const page = await context.newPage();
  page.setDefaultTimeout(25000);
  await page.goto(WEB, { waitUntil: "domcontentloaded" });
  await page.fill("input[type=email]", EMAIL);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForFunction(
    () => !document.querySelector("input[type=password]"),
    null,
    {
      timeout: 30000,
    },
  );
  return page;
};
/** Chọn giá trị trong V2Combobox theo aria-label (ô ở tab đang mở). */
const pick = async (page, label, option) => {
  await page
    .getByLabel(label, { exact: true })
    .locator("visible=true")
    .first()
    .click();
  await page.getByRole("option", { name: option, exact: true }).first().click();
};
/** Cuộn bảng sang phải để thấy tháng 12 và cột cuối năm. */
const scrollToYearEnd = (page) =>
  page
    .locator("table:visible")
    .first()
    .evaluate((table) => {
      const box = table.parentElement;
      if (box) box.scrollLeft = box.scrollWidth;
    });
const openReports = async (page) => {
  await page.goto(`${WEB}/financial-statements-finance`, {
    waitUntil: "domcontentloaded",
  });
  await page
    .getByLabel("Năm", { exact: true })
    .locator("visible=true")
    .first()
    .waitFor();
};

try {
  const desktop = await browser.newContext({
    viewport: { width: 1600, height: 1000 },
  });
  const page = await uiLogin(desktop);

  // ===== 1. Chế độ kế toán ở hồ sơ công ty =====
  await step("F1 hồ sơ công ty có Chế độ kế toán", page, async () => {
    await page.getByText(EMAIL.slice(0, 12)).last().click();
    await page.getByText("Hồ sơ công ty", { exact: true }).first().click();
    await page.getByText("Chế độ kế toán").first().waitFor();
    await shot(
      page,
      "1. Chọn chế độ kế toán",
      "Hồ sơ công ty",
      "Bấm tên tài khoản ở góc trái dưới › **Hồ sơ công ty**. Mục **Kế toán** cho biết công ty đang theo Thông tư nào.",
      "Chế độ ở đây là mặc định của mọi báo cáo B01, B02, B03.",
    );
    const edit = page.getByRole("button", { name: /Chỉnh sửa/ });
    if (await edit.count()) {
      await edit.first().click();
      await page.getByText("Thông tư 133 (doanh nghiệp nhỏ và vừa)").waitFor();
      await shot(
        page,
        "1. Chọn chế độ kế toán",
        "Đổi Thông tư",
        "Bấm **Chỉnh sửa**, chọn **Thông tư 200** hoặc **Thông tư 133**, rồi **Lưu thay đổi**. Ảnh này chỉ minh họa, không lưu.",
      );
      await page.getByRole("button", { name: /^Hủy$/ }).first().click();
    }
    await page.keyboard.press("Escape");
    check("F1 hồ sơ công ty có Chế độ kế toán", true);
  });

  // ===== 2. Số chi nhánh bắt buộc =====
  await step("F2 form chi nhánh bắt buộc mã số", page, async () => {
    await page.goto(`${WEB}/settings-branch`, {
      waitUntil: "domcontentloaded",
    });
    await page
      .locator("button:visible", { hasText: /Tạo mới/ })
      .first()
      .click();
    const field = page.getByLabel("Mã số chi nhánh");
    if (!(await field.isVisible().catch(() => false))) {
      await page
        .getByRole("menuitem")
        .first()
        .click()
        .catch(() => {});
    }
    await field.waitFor();
    await shot(
      page,
      "2. Số chi nhánh",
      "Mã số chi nhánh bắt buộc",
      "Khi thêm chi nhánh phải nhập **Mã số chi nhánh** đúng 2 chữ số (01, 02…). Để trống thì nút Lưu bị khóa.",
      "Mã số này là phần `XX` trong TK con, ví dụ `1111021` = TK `1111` + chi nhánh `02` + sổ tài chính `1`.",
    );
    check(
      "F2 form chi nhánh bắt buộc mã số",
      (await field.getAttribute("aria-invalid")) === "true",
    );
    await page.keyboard.press("Escape");
  });

  // ===== 3. Cân đối phát sinh =====
  await step("F3 cân đối phát sinh", page, async () => {
    await openReports(page);
    await pick(page, "Năm", YEAR);
    await page.getByRole("switch").first().click();
    await page.getByTestId("tb-row-1111").waitFor();
    await shot(
      page,
      "3. Cân đối phát sinh",
      "Bảng cân đối phát sinh",
      "Tab **Cân đối phát sinh**, bật **Gồm bút toán chờ duyệt** để xem trước. Dòng xanh phía trên báo bảng cân (tổng Nợ = tổng Có).",
    );
    await page
      .locator("tr", { has: page.getByTestId("tb-row-1111") })
      .getByRole("button", { name: /Mở rộng dòng/ })
      .click();
    await page.locator('[data-testid^="tb-child-1111"]').first().waitFor();
    await shot(
      page,
      "3. Cân đối phát sinh",
      "Mở TK con theo chi nhánh",
      "Bấm mũi tên cạnh TK đã tách (ví dụ `1111`) để thấy từng TK con theo chi nhánh và sổ.",
    );
    const text = await page.locator("body").innerText();
    check("F3 cân đối phát sinh", text.includes("Bảng cân"));
  });

  // ===== 4. Kết quả kinh doanh =====
  await step("F4 B02", page, async () => {
    await page.getByRole("tab", { name: /Kết quả kinh doanh/ }).click();
    await page.getByTestId("statement-row-01").waitFor();
    await page.getByRole("switch").locator("visible=true").first().waitFor();
    await shot(
      page,
      "4. Kết quả kinh doanh (B02)",
      "Mẫu B02-DNN theo tháng",
      "Tab **Kết quả kinh doanh**: mỗi chỉ tiêu một dòng, 12 tháng và cột Cả năm. Tên mẫu hiện ở góc trái (B02-DNN khi theo TT133, mặc định).",
    );
    check(
      "F4 B02",
      (await page.locator("body").innerText()).includes("B02-DNN"),
    );
  });

  // ===== 5. Cân đối kế toán =====
  await step("F5 B01 TT133 và đổi TT200", page, async () => {
    await page.getByRole("tab", { name: /Cân đối kế toán/ }).click();
    await page.getByTestId("statement-row-200").waitFor();
    const switchOn = page
      .getByRole("switch", { checked: false })
      .locator("visible=true");
    if (await switchOn.count()) await switchOn.first().click();
    await page.waitForTimeout(800);
    await scrollToYearEnd(page);
    await shot(
      page,
      "5. Cân đối kế toán (B01)",
      "Mẫu B01-DNN (mặc định)",
      "Tab **Cân đối kế toán** theo TT133 (mặc định): tổng tài sản mã 200, nguồn vốn mã 500; cột Đầu năm, số dư cuối từng tháng và Cuối năm. Nếu tài sản khác nguồn vốn, dòng đỏ phía trên cảnh báo; xem dòng **Chênh lệch** và **Chưa phân loại** ở cuối bảng.",
    );
    await pick(page, "Chế độ", "TT200");
    await page.getByTestId("statement-row-270").waitFor();
    await scrollToYearEnd(page);
    await shot(
      page,
      "5. Cân đối kế toán (B01)",
      "Xem tạm theo TT200",
      "Đổi ô **Chế độ** sang TT200 để xem mẫu B01-DN (tổng tài sản mã 270, nguồn vốn mã 440). Lựa chọn này không đổi hồ sơ công ty.",
    );
    check(
      "F5 B01 TT133 và đổi TT200",
      (await page.locator("body").innerText()).match(/Mẫu B01-DN(?!N)/) !==
        null,
    );
  });

  // ===== 6. Điện thoại =====
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
  });
  const phone = await uiLogin(mobile);
  await step("F6 trên điện thoại", phone, async () => {
    await openReports(phone);
    await phone
      .getByText("Cân đối phát sinh")
      .locator("visible=true")
      .first()
      .click();
    await phone
      .getByText("Cân đối kế toán")
      .locator("visible=true")
      .last()
      .click();
    await phone.getByTestId("statement-row-200").waitFor();
    await phone.getByRole("switch").locator("visible=true").first().click();
    await phone.waitForTimeout(800);
    await shot(
      phone,
      "6. Trên điện thoại",
      "Báo cáo trên điện thoại",
      "Màn 390 px: cột chỉ tiêu đứng yên, kéo ngang để xem từng tháng.",
    );
    const overflow = await phone.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    check("F6 trên điện thoại", !overflow);
  });
} finally {
  await browser.close();
}

writeGuideMd(DIR, MD_FILE, { ...DOC, meta: metaOf(guide), guide });
const failed = results.filter((r) => !r.pass);
console.log(
  `\n${results.length - failed.length}/${results.length} PASS · md: ${DIR}${MD_FILE}`,
);
process.exit(failed.length ? 1 : 0);
