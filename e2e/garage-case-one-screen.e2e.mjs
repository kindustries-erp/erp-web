// E2E phiếu dịch vụ garage một màn hình (/cases-garage, KINDU-6144), kèm ảnh hướng dẫn HUONG-DAN-PHIEU-DICH-VU-MOT-MAN-HINH.md.
// A. Tạo qua API hai phiếu NATIVE xe thường chưa có giá vốn. Mở phiếu ở 1440x900: hàng đầu đúng các ô đã chốt, báo giá
//    ngang hàng Hạng mục, không lộ giá vốn/GCN/lợi nhuận, nút ở chân màn hình, trang không cuộn.
// B. Sửa: gõ tên dài thì bảng không trượt ngang, thấy đủ tên. Ô ít nhập ở "Thông tin khác". Tick Xuất hóa đơn mới mở.
//    Xe thường nhập được Hoa hồng GĐV và lưu được (API kiểm lại).
// C. In Lợi nhuận dự kiến khi thiếu giá vốn: mở modal, khóa "Lưu và in"; lưu lỗi thì không in; nhập đủ rồi lưu thì in
//    đúng một lần theo số mới.
// D. In từ bảng danh sách khi thiếu giá vốn: mở phiếu kèm modal.
// E. Màn hình thấp (1366x700) và mobile (390x844): cuộn cả trang, không tràn ngang. Form tạo mới cùng bố cục.
// `finally` xóa mềm hai phiếu thử. Chỉ chạy trên DB dev/test/staging.
// Biến môi trường: E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL (mặc định ai-test-admin), E2E_CHROME_PATH.
// Chạy: bun run e2e:garage-case-one-screen
import { chromium } from "playwright-core";
import { mkdirSync, readdirSync, unlinkSync } from "node:fs";
import { resolveApiUrl, resolveWebUrl } from "./e2e-ports.mjs";
import { rebuildGuideMdOnly, shotFileName, writeGuideMd } from "./guide-md.mjs";

const DIR = new URL("./.artifacts/case-one-screen-guide/", import.meta.url)
  .pathname;
const MD_FILE = "HUONG-DAN-PHIEU-DICH-VU-MOT-MAN-HINH.md";
const META = `Ảnh chụp ngày ${new Date().toLocaleDateString("vi-VN")} trên môi trường thử, dữ liệu là phiếu thử E2E.`;
const DOC = {
  title: "Phiếu dịch vụ garage trên một màn hình",
  intro: [
    "Ví dụ dùng từ đầu tới cuối: xe thường, 2 lọc dầu giá 150.000 và 1 công thay giá 200.000.",
    "",
    "| Cần nhập | Nằm ở đâu |",
    "| :--- | :--- |",
    "| Biển số, số điện thoại, tên khách, xe bảo hiểm, bên bảo hiểm, số khung, số máy, mã số thuế, địa chỉ | Khung đầu phiếu |",
    "| Hạng mục, chiết khấu, thuế suất | Bảng bên trái |",
    "| Phân loại, cố vấn, chiết khấu phiếu, hoa hồng, tổng tiền | Cột **Thông tin báo giá** bên phải |",
    "| Mã khách, hãng xe, số km, ngày giờ, ghi chú, chi nhánh | Nút **Thông tin khác** |",
    "| Giá vốn, gia công ngoài (GCN), phụ tùng ngoài phiếu | Nút **Nội bộ** |",
    "| Thông tin người mua trên hóa đơn | Tick **Xuất hóa đơn** |",
    "| Phiếu xuất kho, hiệu quả kinh doanh, tổng kết chi phí | Tab **Tài chính** |",
  ],
  notes: [
    "- Giá vốn không hiện trên màn chính vì khách đứng gần có thể nhìn thấy. Bấm **Nội bộ** khi cần xem hoặc nhập.",
    "- Phụ tùng để trống giá vốn là thiếu. Không có chi phí thì nhập 0. Dịch vụ chỉ cần giá vốn khi tick GCN.",
    "- Tài khoản không có quyền sửa phiếu thì không in được Lợi nhuận dự kiến khi còn thiếu giá vốn, hệ thống chỉ báo số hạng mục thiếu.",
    "- Các ô trong **Thông tin khác** và **Nội bộ** được lưu cùng phiếu khi bấm **Lưu thay đổi**.",
    "- Cửa sổ trình duyệt thấp hoặc hẹp thì cả phiếu cuộn như trang bình thường.",
  ],
};
if (rebuildGuideMdOnly(DIR, MD_FILE, () => ({ ...DOC, meta: META })))
  process.exit(0);

const API = resolveApiUrl();
const WEB = resolveWebUrl();
const PASSWORD = process.env.E2E_PASSWORD;
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
if (!PASSWORD) {
  console.error("Thiếu E2E_PASSWORD.");
  process.exit(2);
}
mkdirSync(DIR, { recursive: true });
for (const f of readdirSync(DIR))
  if (f.endsWith(".png")) unlinkSync(`${DIR}${f}`);

const TAG = `E2E${Date.now().toString(36).toUpperCase()}`;
const LONG_NAME =
  "Lọc dầu động cơ chính hãng dùng cho xe tải nhẹ đời 2019 đến 2023, kèm gioăng và công kiểm tra rò rỉ sau khi thay";
const results = [];
const check = (name, pass, detail = "") => {
  results.push({ name, pass: !!pass });
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${name}${detail !== "" ? " — " + String(detail).slice(0, 200) : ""}`,
  );
};
const guide = [];
const shot = async (page, section, title, caption, why) => {
  await page.waitForTimeout(700);
  await page.evaluate(() => {
    for (const tip of document.querySelectorAll("[role='tooltip']")) {
      const box = tip.closest("[data-radix-popper-content-wrapper]");
      if (box) box.style.visibility = "hidden";
    }
  });
  const no = guide.length + 1;
  const file = shotFileName(no, title);
  await page.screenshot({ path: `${DIR}${file}` });
  guide.push({ no, section, title, caption, file, ...(why ? { why } : {}) });
};
async function step(name, page, fn) {
  try {
    await fn();
  } catch (err) {
    await page.screenshot({ path: `${DIR}../one-screen-error-${name[0]}.png` });
    check(name, false, err instanceof Error ? err.message : err);
  }
}

// ---------- API ----------
const login = await fetch(`${API}/api/v2/auth-sessions/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const token = (await login.json()).data?.accessToken;
check("A0 đăng nhập API", Boolean(token));
const api = async (method, path, body) => {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  return { status: res.status, data: data?.data ?? data };
};
const caseOf = async (id) =>
  (await api("GET", `/api/v2/cases-garage/${id}`)).data;
const linesOf = (record) =>
  (record?.services ?? [])
    .filter((l) => !l.externalDeletedAt)
    .sort((a, b) => a.lineNumber - b.lineNumber);
const createCase = async (suffix) =>
  (
    await api("POST", "/api/v2/cases-garage", {
      licensePlate: `${TAG}${suffix}`,
      customerName: `${TAG} khách ${suffix}`,
      customerPhone: "84900000003",
      services: [
        {
          productName: "Lọc dầu",
          productTypeCode: "PT",
          quantity: 2,
          unitPrice: 150000,
        },
        {
          productName: "Công thay lọc dầu",
          productTypeCode: "DV",
          quantity: 1,
          unitPrice: 200000,
        },
      ],
    })
  ).data;

// ---------- trình duyệt ----------
const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  locale: "vi-VN",
});
// Không mở hộp thoại in; đếm số lần in và giữ nội dung bản in cuối.
await context.addInitScript(() => {
  if (window.top !== window) {
    window.print = () => {
      window.top.__prints = (window.top.__prints ?? 0) + 1;
      window.top.__printText = document.body.innerText;
    };
    return;
  }
  window.__prints = 0;
  const hook = (frame) => {
    if (!frame.contentWindow) return;
    frame.contentWindow.print = () => {
      window.__prints += 1;
      window.__printText = frame.contentDocument?.body?.innerText ?? "";
    };
  };
  new MutationObserver((records) => {
    for (const r of records)
      for (const n of r.addedNodes)
        if (n instanceof HTMLIFrameElement)
          n.addEventListener("load", () => hook(n));
  }).observe(document, { childList: true, subtree: true });
});
const page = await context.newPage();
page.setDefaultTimeout(15000);
const prints = () => page.evaluate(() => window.__prints ?? 0);
const view = page.getByTestId("garage-case-entry-view").first();
const button = (name, exact = true) =>
  page.getByRole("button", { name, exact }).locator("visible=true");
const field = (label) =>
  page.locator(`[aria-label="${label}"]:visible`).first();
const type = async (label, value) => {
  const input = field(label);
  await input.click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.type(value);
  await input.press("Tab");
};
const openCase = async (id, mode = "") => {
  await page.goto(`${WEB}/cases-garage?tab=cases&open=${id}${mode}`, {
    waitUntil: "domcontentloaded",
  });
  await view.waitFor({ timeout: 40000 });
};
const startEdit = async () => {
  await button("Chuyển sang chế độ chỉnh sửa").first().click();
  await button("Lưu thay đổi").first().waitFor();
};
const internal = page.getByTestId("garage-case-internal-modal");
const printProfit = async () => {
  await button("In báo giá").first().click();
  await page
    .getByText("Lợi nhuận dự kiến", { exact: true })
    .locator("visible=true")
    .last()
    .click();
};
// Phần bảng bị đẩy ra ngoài khung (px); 0 là thấy đủ mọi cột.
const hiddenWidth = (root) =>
  root
    .locator("table")
    .first()
    .evaluate((t) => t.parentElement.scrollWidth - t.parentElement.clientWidth);
const sectionBox = (key) =>
  view.locator(`[data-section-key="${key}"]`).first().boundingBox();

const ids = [];
try {
  const first = await createCase("A");
  const second = await createCase("B");
  for (const c of [first, second]) if (c?.id) ids.push(c.id);
  check("A1 tạo hai phiếu thử", ids.length === 2, first?.caseCode);
  await page.goto(WEB, { waitUntil: "domcontentloaded" });
  await page.fill("input[type=email]", EMAIL);
  await page.fill("input[type=password]", PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForFunction(
    () => !document.querySelector("input[type=password]"),
    null,
    { timeout: 30000 },
  );
  await page.waitForTimeout(1000);

  await step("A xem phiếu", page, async () => {
    await openCase(ids[0]);
    await page.waitForTimeout(1200);
    check(
      "A2 bố cục cố định ở 1440x900",
      (await view.getAttribute("data-layout")) === "fixed",
    );
    const [lines, quote] = [
      await sectionBox("lines"),
      await sectionBox("quote"),
    ];
    check(
      "A3 Thông tin báo giá ngang hàng Hạng mục",
      Math.abs(lines.y - quote.y) < 4 && quote.x > lines.x + lines.width - 4,
      `${Math.round(lines.y)}/${Math.round(quote.y)}`,
    );
    check(
      "A3b bảng thấy đủ cột Thành tiền",
      (await hiddenWidth(view)) <= 1,
      await hiddenWidth(view),
    );
    const text = await view.innerText();
    const leaked = [/giá vốn/i, /\bGCN\b/, /lợi nhuận/i, /hiệu quả/i].filter(
      (r) => r.test(text),
    );
    check(
      "A4 không lộ giá vốn, GCN, lợi nhuận",
      leaked.length === 0,
      leaked.join(),
    );
    const save = await button("In báo giá").first().boundingBox();
    check(
      "A5 nút ở chân màn hình, nằm trong khung nhìn",
      save.y > 780 && save.y + save.height <= 900,
      Math.round(save.y),
    );
    const scroll = await view.evaluate((el) => {
      let node = el.parentElement;
      while (node && getComputedStyle(node).overflowY !== "auto")
        node = node.parentElement;
      return node ? node.scrollHeight - node.clientHeight : 0;
    });
    check(
      "A6 cả phiếu vừa một màn hình, trang không cuộn",
      scroll <= 1,
      scroll,
    );
    await shot(
      page,
      "Xem phiếu",
      "Mở phiếu",
      "Mọi thứ cần báo giá nằm trên một màn hình: hàng đầu là xe và khách, bên trái là **Hạng mục**, bên phải là **Thông tin báo giá** kèm tổng tiền. Tổng của ví dụ là 500.000. Các nút **In báo giá** và lưu nằm ở chân màn hình.",
    );
  });

  await step("B sửa phiếu", page, async () => {
    await startEdit();
    const name = field("Tên SP-DV 1");
    await name.click();
    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.press("Backspace");
    const track = () =>
      page.evaluate(() => {
        const input = document.querySelector('[aria-label="Tên SP-DV 1"]');
        const table = input.closest("table");
        const lefts = [];
        for (let n = input; n; n = n.parentElement) lefts.push(n.scrollLeft);
        return {
          scrolled: lefts.some((v) => v !== 0),
          x: Math.round(table.getBoundingClientRect().x),
          hidden: input.scrollHeight - input.clientHeight,
        };
      });
    const before = await track();
    const seen = [];
    for (const char of LONG_NAME) {
      await page.keyboard.type(char);
      seen.push(await track());
    }
    check(
      "B1 gõ tên dài: bảng không trượt ngang lần nào",
      seen.every((s) => !s.scrolled && s.x === before.x),
      `${seen.length} phím`,
    );
    const last = await track();
    check(
      "B2 thấy đủ tên dài trong ô",
      last.hidden <= 1 && (await name.inputValue()) === LONG_NAME,
      last.hidden,
    );
    await field("Số lượng 1").click();
    await shot(
      page,
      "Nhập phiếu",
      "Nhập hạng mục",
      "Bấm **Chỉnh sửa** ở đầu phiếu rồi nhập thẳng vào bảng. Tên dài tự xuống dòng nên đọc được đầy đủ. Ô chiết khấu nhận cả % lẫn số tiền.",
    );

    check(
      "B3 xe thường có đủ ô hoa hồng, người môi giới, giám định viên",
      (
        await Promise.all(
          [
            "Hoa hồng KH",
            "Hoa hồng MG",
            "Hoa hồng GĐV",
            "Người môi giới",
            "Giám định viên",
          ].map((label) => field(label).count()),
        )
      ).every((n) => n === 1),
    );
    await type("Hoa hồng GĐV", "50000");
    await shot(
      page,
      "Nhập phiếu",
      "Nhập hoa hồng",
      "Ở cột **Thông tin báo giá**, chọn phân loại, cố vấn rồi nhập hoa hồng. Xe thường cũng nhập được **Hoa hồng GĐV** và **Giám định viên**. Ví dụ nhập Hoa hồng GĐV 50.000.",
    );

    const topText = await page
      .getByTestId("garage-case-entry-top-bar-extra")
      .innerText();
    check(
      "B3c khung đầu phiếu có Số khung, Số máy, Mã số thuế, Địa chỉ",
      ["Số khung", "Số máy", "Mã số thuế", "Địa chỉ"].every((v) =>
        topText.includes(v),
      ),
    );
    await type("Địa chỉ", "12 Phổ Quang");
    await button(/^Thông tin khác(?!h)/, false)
      .first()
      .click();
    const more = page.getByTestId("garage-case-entry-more");
    await more.waitFor();
    const moreText = await more.innerText();
    check(
      "B4 Thông tin khác có khách, xe, thông tin chung, ghi chú; không lặp ô đã ở khung đầu phiếu",
      ["Mã khách", "Hãng xe", "Số chứng từ", "Chi nhánh", "Ghi chú"].every(
        (v) => moreText.includes(v),
      ) &&
        !["Số khung", "Số máy", "Mã số thuế"].some((v) => moreText.includes(v)),
    );
    const [general, attributes] = await Promise.all(
      ["Thông tin chung", "Thuộc tính mặc định"].map((title) =>
        more.getByText(title, { exact: true }).boundingBox(),
      ),
    );
    check(
      "B4b Thông tin chung và Thuộc tính mặc định cùng một hàng",
      Math.abs(general.y - attributes.y) <= 2 && attributes.x > general.x + 100,
      JSON.stringify([general, attributes]),
    );
    await shot(
      page,
      "Nhập phiếu",
      "Mở Thông tin khác",
      "Bấm **Thông tin khác** ở hàng đầu để nhập các ô ít dùng: mã khách, hãng xe, dòng xe, số km, ngày giờ, ghi chú. Nhập xong bấm **Xong**, các ô này được lưu cùng phiếu.",
    );
    await page
      .getByRole("dialog")
      .filter({ has: more })
      .last()
      .getByRole("button", { name: "Xong", exact: true })
      .click();
    await more.waitFor({ state: "hidden" });

    check(
      "B5 chưa tick thì chưa hiện thông tin xuất hóa đơn",
      (await page.getByTestId("garage-case-entry-invoice").count()) === 0,
    );
    await page.getByRole("checkbox", { name: "Xuất hóa đơn" }).first().click();
    const tax = page.getByTestId("garage-case-invoice-tax-modal");
    await tax.waitFor();
    const taxDialog = page.getByRole("dialog").filter({ has: tax }).last();
    await taxDialog.getByRole("button", { name: "8%", exact: true }).click();
    await taxDialog.getByRole("button", { name: "Áp dụng tất cả" }).click();
    const invoiceToggle = view
      .locator('[data-section-key="insurance"]')
      .getByTestId("drawer-section-toggle-btn");
    await invoiceToggle.waitFor();
    check(
      "B6 tick rồi phần xuất hóa đơn vẫn thu gọn, bấm mới mở",
      (await invoiceToggle.getAttribute("aria-expanded")) === "false",
    );
    check(
      "B6b thêm cột thuế, bảng vẫn thấy đủ cột khi sửa",
      (await hiddenWidth(view)) <= 1,
      await hiddenWidth(view),
    );
    await shot(
      page,
      "Nhập phiếu",
      "Bật xuất hóa đơn",
      "Tick **Xuất hóa đơn** dưới bảng hạng mục, chọn thuế suất chung 8% rồi bấm **Áp dụng tất cả**. Tổng sau thuế của ví dụ là 540.000. Phần **Thông tin xuất hóa đơn** luôn thu gọn, bấm mũi tên ở đầu phần khi cần nhập thông tin người mua.",
      "xe bảo hiểm bắt buộc có hóa đơn nên ô này luôn bật và không bỏ tick được.",
    );

    await button("Lưu thay đổi").first().click();
    await button("Lưu thay đổi").first().waitFor({ state: "hidden" });
    const saved = await caseOf(ids[0]);
    check(
      "B7 lưu được hoa hồng GĐV xe thường, địa chỉ, tên dài, thuế",
      saved.quoteDetail?.insurerCommissionAmount === 50000 &&
        saved.quoteDetail?.customerAddress === "12 Phổ Quang" &&
        !saved.quoteDetail?.isInsuranceVehicle &&
        linesOf(saved)[0]?.productName === LONG_NAME &&
        linesOf(saved).every((l) => l.taxRate === 8),
      JSON.stringify([
        saved.quoteDetail?.insurerCommissionAmount,
        saved.quoteDetail?.customerAddress,
        linesOf(saved).map((l) => l.taxRate),
      ]),
    );
  });

  await step("C in Lợi nhuận dự kiến", page, async () => {
    await openCase(ids[0]);
    await page.waitForTimeout(800);
    await printProfit();
    await internal.waitFor();
    const saveAndPrint = button("Lưu và in");
    check(
      "C1 thiếu giá vốn: mở modal, khóa Lưu và in, chưa in",
      (await saveAndPrint.isDisabled()) && (await prints()) === 0,
      (await internal.innerText()).match(/Còn \d+ hạng mục/)?.[0],
    );
    await shot(
      page,
      "In Lợi nhuận dự kiến",
      "Thiếu giá vốn",
      "Ở chân màn hình bấm **In báo giá**, chọn **Lợi nhuận dự kiến**. Phiếu còn hạng mục chưa có giá vốn thì hệ thống mở **Thông tin nội bộ** và báo còn mấy hạng mục, chưa in.",
      "thiếu giá vốn thì lợi nhuận in ra sẽ cao hơn thực tế.",
    );
    await type("Giá vốn 1", "90000");
    check("C2 nhập đủ thì mở khóa Lưu và in", await saveAndPrint.isEnabled());
    await shot(
      page,
      "In Lợi nhuận dự kiến",
      "Nhập giá vốn rồi Lưu và in",
      "Nhập giá vốn một đơn vị của từng phụ tùng (ví dụ 90.000), tick **GCN** và nhập tiền nếu dịch vụ thuê ngoài. Nhập đủ thì bấm **Lưu và in**.",
    );
    check(
      "C2b modal thấy đủ cột Tổng vốn",
      (await hiddenWidth(internal)) <= 1 &&
        /180[.,]000/.test(await internal.innerText()),
      await hiddenWidth(internal),
    );
    // Lưu lỗi: chặn đúng một request sửa dòng.
    const lineUrl = /\/api\/v2\/cases-garage\/[^/]+\/services\//;
    let blocked = 0;
    await page.route(lineUrl, (route) => {
      if (route.request().method() === "GET") return route.continue();
      blocked += 1;
      return route.fulfill({ status: 500, body: '{"message":"E2E lỗi lưu"}' });
    });
    await saveAndPrint.click();
    await page.waitForTimeout(2500);
    check(
      "C3 lưu lỗi: không in, modal vẫn mở",
      blocked > 0 && (await prints()) === 0 && (await internal.isVisible()),
      `chặn ${blocked} request`,
    );
    await page.unroute(lineUrl);
    check(
      "C4 lưu lỗi: vẫn giữ giá vốn vừa nhập",
      (await field("Giá vốn 1").inputValue()).replace(/\D/g, "") === "90000",
      await field("Giá vốn 1").inputValue(),
    );
    await type("Giá vốn 1", "90000");
    await saveAndPrint.click();
    await page.waitForFunction(() => window.__prints > 0, null, {
      timeout: 20000,
    });
    await page.waitForTimeout(1500);
    const printed = await page.evaluate(() => window.__printText);
    check(
      "C5 lưu xong thì in đúng một lần, bản in có giá vốn mới",
      (await prints()) === 1 && /180[.,]000/.test(printed),
      `${await prints()} lần`,
    );
    const saved = await caseOf(ids[0]);
    check(
      "C6 API lưu tổng vốn dòng 1 = 180.000",
      linesOf(saved)[0]?.partsCost === 180000,
      linesOf(saved)[0]?.partsCost,
    );
    check("C7 modal đóng, phiếu về chế độ xem", !(await internal.isVisible()));
    await page
      .getByRole("tab", { name: /Tài chính/ })
      .or(page.getByText("Tài chính", { exact: true }))
      .locator("visible=true")
      .first()
      .click();
    await page
      .getByText("Hiệu quả kinh doanh", { exact: true })
      .first()
      .waitFor();
    check(
      "C8 hiệu quả và tổng kết nằm ở tab Tài chính",
      await page
        .getByText(/^Tổng kết & cơ cấu chi phí$/i)
        .first()
        .isVisible(),
    );
    await shot(
      page,
      "In Lợi nhuận dự kiến",
      "Xem hiệu quả ở tab Tài chính",
      "Hiệu quả kinh doanh, tổng kết chi phí và phiếu xuất kho nằm ở tab **Tài chính**, không hiện ở tab **Chi tiết**. Số liệu chỉ có sau khi phiếu chuyển sang Hoàn thành.",
    );
  });

  await step("D in từ bảng danh sách", page, async () => {
    await page.goto(
      `${WEB}/cases-garage?tab=cases&search=${encodeURIComponent(second.caseCode)}`,
      { waitUntil: "domcontentloaded" },
    );
    const search = page.getByPlaceholder(/^Tìm số chứng từ/).first();
    await search.waitFor({ timeout: 40000 });
    await search.fill(second.caseCode);
    const row = page
      .locator("tbody tr")
      .filter({ hasText: second.caseCode })
      .first();
    await row.waitFor({ timeout: 20000 });
    await row.hover();
    await row
      .getByRole("button", { name: "Thao tác khác" })
      .first()
      .click({ force: true });
    await page
      .getByText("Lợi nhuận dự kiến", { exact: true })
      .locator("visible=true")
      .last()
      .click();
    await internal.waitFor({ timeout: 30000 });
    check(
      "D1 mở phiếu kèm modal nhập giá vốn, chưa in",
      (await prints()) === 0 && !page.url().includes("openMode"),
      page.url().split("?")[1],
    );
    await button("Để sau").click();
    await internal.waitFor({ state: "hidden" });
    check(
      "D2 Để sau thì về phiếu đang sửa, không in",
      (await prints()) === 0 &&
        (await button("Lưu thay đổi").first().isVisible()),
    );
  });

  await step("E cỡ màn hình khác và form tạo", page, async () => {
    const overflow = () =>
      page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
    await page.setViewportSize({ width: 1366, height: 700 });
    await openCase(ids[0]);
    check(
      "E1 màn hình thấp thì cuộn cả trang",
      (await view.getAttribute("data-layout")) === "scroll" &&
        (await overflow()) <= 0,
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await openCase(ids[0]);
    await page.waitForTimeout(1000);
    const box = await view.boundingBox();
    check(
      "E2 mobile không tràn ngang",
      (await overflow()) <= 0 && box.x >= 0 && box.x + box.width <= 391,
      `${Math.round(box.x)}+${Math.round(box.width)}`,
    );
    await page.screenshot({ path: `${DIR}../one-screen-mobile.png` });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${WEB}/cases-garage?tab=cases&open=new`, {
      waitUntil: "domcontentloaded",
    });
    await page
      .getByTestId("case-garage-create-drawer")
      .waitFor({ timeout: 40000 });
    await page.waitForTimeout(1000);
    const [lines, quote] = [
      await sectionBox("lines"),
      await sectionBox("quote"),
    ];
    check(
      "E3 form tạo cùng bố cục, nút Lưu ở chân màn hình",
      (await view.getAttribute("data-layout")) === "fixed" &&
        Math.abs(lines.y - quote.y) < 4 &&
        (await button("Lưu").first().boundingBox()).y > 780,
    );
    await shot(
      page,
      "Tạo phiếu mới",
      "Form tạo phiếu",
      "Form tạo phiếu cùng bố cục với phiếu đã có. Nhập biển số, số điện thoại, tên khách, hạng mục rồi bấm **Lưu**. Mục **Lợi nhuận dự kiến** chỉ có sau khi phiếu đã được lưu.",
    );
  });
} catch (err) {
  check("lỗi không mong đợi", false, err instanceof Error ? err.message : err);
} finally {
  for (const id of ids) {
    const res = await api("DELETE", `/api/v2/cases-garage/${id}`);
    check("Z dọn phiếu thử", res.status < 300, res.status);
  }
  await browser.close();
}
const failed = results.filter((r) => !r.pass).length;
// Bước dọn hỏng không làm sai nội dung hướng dẫn.
if (results.every((r) => r.pass || r.name.startsWith("Z")))
  writeGuideMd(DIR, MD_FILE, { ...DOC, meta: META, guide });
console.log(`\n${results.length - failed}/${results.length} PASS`);
process.exit(failed ? 1 : 0);
