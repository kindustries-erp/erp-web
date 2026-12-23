// E2E trang quy trình phân hệ Kế toán (/workflow?group=accounting): bấm tên nhóm trên menu, 6 bước,
// thẻ mở đúng tab, Ctrl+K tìm câu "Tôi muốn…", bản đồ Trang chủ, người không có quyền, mobile.
// API được giả lập trong trình duyệt nên không cần tài khoản, không đụng dữ liệu. Chỉ cần web đang chạy.
// Chạy: E2E_WEB_URL=http://100.75.67.115:5173 bun run e2e:workflow
import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolveWebUrl } from "./e2e-ports.mjs";

const WEB = resolveWebUrl();
const CHROME = process.env.E2E_CHROME_PATH ?? "/usr/bin/google-chrome";
const SHOTS = fileURLToPath(
  new URL("./.artifacts/workflow-accounting/", import.meta.url),
);
mkdirSync(SHOTS, { recursive: true });

const ALL = [{ resource: "*", action: "*" }];
const GARAGE = ["garage", "garage_cashflow", "garage_debts"].map(
  (resource) => ({
    resource,
    action: "read",
  }),
);
const STEPS = [
  "documents",
  "classify",
  "netoff",
  "posting",
  "reports",
  "closing",
];
const PROCESS_URL = "/workflow?group=accounting";

const results = [];
const check = (step, pass, detail = "") => {
  results.push(!!pass);
  console.log(
    `${pass ? "PASS" : "FAIL"}  ${step}${detail ? ` — ${detail}` : ""}`,
  );
};

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});

async function openAs({
  email,
  permissions,
  width = 1366,
  height = 768,
  preferences,
}) {
  const context = await browser.newContext({
    viewport: { width, height },
    hasTouch: width < 768,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.setDefaultNavigationTimeout(120000);
  const user = { id: "u1", email, status: "active", employeeId: null };
  await page.route("**/api/**", (route) => {
    const request = route.request();
    if (!["fetch", "xhr", "preflight"].includes(request.resourceType())) {
      return route.continue();
    }
    const headers = {
      "access-control-allow-origin": new URL(WEB).origin,
      "access-control-allow-credentials": "true",
      "access-control-allow-headers":
        request.headers()["access-control-request-headers"] ?? "*",
      "access-control-allow-methods": "*",
    };
    if (request.method() === "OPTIONS") {
      return route.fulfill({ status: 204, headers });
    }
    const path = new URL(request.url()).pathname;
    if (path.endsWith("/auth-sessions/login")) {
      return route.fulfill({
        headers,
        json: {
          data: {
            accessToken: "t",
            refreshToken: "r",
            expiresIn: 86400,
            tokenType: "Bearer",
            user,
            preferences,
          },
        },
      });
    }
    if (path.endsWith("/auth-sessions/profile")) {
      return route.fulfill({
        headers,
        json: { data: { ...user, employee: null, permissions, preferences } },
      });
    }
    return route.fulfill({ status: 503, headers, json: { message: "e2e" } });
  });
  return { page, close: () => context.close() };
}

async function login(page, path = "/") {
  await page.goto(WEB + path, { waitUntil: "domcontentloaded" });
  await page.locator("input[type=email]").first().fill("e2e@example.com");
  await page.locator("input[type=password]").first().fill("e2e-password");
  await page.locator("button[type=submit]").first().click();
}

const urlOf = (page) => {
  const url = new URL(page.url());
  return url.pathname + url.search;
};
const waitUrl = (page, test) =>
  page
    .waitForURL((url) => test(url.pathname + url.search), { timeout: 30000 })
    .then(() => true)
    .catch(() => false);
const waitProcessReady = (page) =>
  page.getByTestId("process-step-documents").waitFor();
// Chữ tên nhóm Kế toán trên sidebar hoặc top-nav (tùy giao diện đang bật).
const sectionLabel = (page) =>
  page
    .locator(
      '[aria-label^="Mở quy trình"], [data-testid="top-nav-label-sec-accounting"]',
    )
    .first();

// A. Kế toán: bấm tên nhóm, xem 6 bước, mở đúng tab, Ctrl+K, bản đồ Trang chủ
const accountant = await openAs({
  email: "ketoan@greenwayauto.vn",
  permissions: ALL,
});
try {
  const { page } = accountant;
  await login(page);
  await page.getByTestId("ecosystem-node-sec-accounting").waitFor();

  await sectionLabel(page).click();
  check(
    "A1 bấm tên nhóm KẾ TOÁN mở trang quy trình",
    await waitUrl(page, (u) => u === PROCESS_URL),
    urlOf(page),
  );
  await waitProcessReady(page);
  const visible = [];
  for (const id of STEPS) {
    if (await page.getByTestId(`process-step-${id}`).isVisible())
      visible.push(id);
  }
  check(
    "A2 đủ 6 bước đúng thứ tự",
    visible.join() === STEPS.join(),
    visible.join(" → "),
  );
  const closing = page.getByTestId("process-step-closing");
  check(
    "A3 bước Khóa kỳ ghi Chưa hỗ trợ, không có nút mở trang",
    (await closing.getByText("Chưa hỗ trợ").first().isVisible()) &&
      (await closing.locator("a").count()) === 0,
  );
  check(
    "A4 có khối Thiết lập và Bản cũ",
    (await page.getByTestId("process-setup").isVisible()) &&
      (await page.getByTestId("process-legacy").isVisible()),
  );
  await page.screenshot({ path: SHOTS + "01-trang-quy-trinh.png" });
  check(
    "A4b danh sách Tôi muốn thu gọn 6 câu, bấm Xem tất cả thì hiện hết",
    (await page
      .locator(
        '[data-testid^="home-intent-"]:not([data-testid="home-intent-show-all"])',
      )
      .count()) === 6 &&
      (await page
        .getByTestId("home-intent-show-all")
        .click()
        .then(() => true)) &&
      (await page.locator('[data-testid^="home-intent-"]').count()) === 14,
  );
  await page.getByTestId("process-setup").scrollIntoViewIfNeeded();
  await page.screenshot({ path: SHOTS + "01b-thiet-lap-ban-cu.png" });

  await page.getByTestId("process-step-posting").locator("a").first().click();
  check(
    "A5 thẻ Nhật ký chung mở tab Chờ duyệt",
    await waitUrl(
      page,
      (u) =>
        u.startsWith("/journal-entries-finance") && u.includes("tab=pending"),
    ),
    urlOf(page),
  );

  await page.keyboard.press("Control+k");
  const searchBox = page.getByRole("dialog").getByRole("textbox").first();
  await searchBox.fill("de nghi thanh toan");
  await page.getByTestId("search-group-intent").waitFor();
  await page.screenshot({ path: SHOTS + "02-ctrl-k.png" });
  await page
    .getByRole("dialog")
    .getByText(/đề nghị/i)
    .first()
    .click();
  check(
    "A6 Ctrl+K gõ không dấu ra câu Tôi muốn, chọn thì mở trang quy trình",
    await waitUrl(
      page,
      (u) => u.startsWith("/workflow") && u.includes("intent=payment-request"),
    ),
    urlOf(page),
  );
  const intent = page.getByTestId("home-intent-payment-request");
  await intent.waitFor();
  check(
    "A7 câu được chọn tự bung, có nhãn Có một phần",
    (await intent.locator('[aria-expanded="true"]').count()) === 1 &&
      (await intent.getByText("Có một phần").first().isVisible()),
  );
  await intent.scrollIntoViewIfNeeded();
  await page.screenshot({ path: SHOTS + "03-toi-muon.png" });

  await page
    .getByRole("textbox", { name: "Tìm việc muốn làm…" })
    .fill("trich truoc");
  const accrual = page.getByTestId("home-intent-accrual");
  await accrual.waitFor();
  await page
    .getByTestId("home-intent-payment-request")
    .waitFor({ state: "detached" });
  check(
    "A8 ô tìm trên trang lọc không dấu, câu chưa có chức năng ghi Chưa hỗ trợ",
    (await accrual.getByText("Chưa hỗ trợ").first().isVisible()) &&
      (await page.getByTestId("home-intent-payment-request").count()) === 0,
  );

  await page.getByRole("button", { name: "Trang chủ" }).first().click();
  await page.getByTestId("ecosystem-node-sec-accounting").waitFor();
  await page.getByTestId("ecosystem-node-sec-accounting").locator("h3").click();
  check(
    "A9 bấm Kế toán ở bản đồ Trang chủ mở trang quy trình",
    await waitUrl(page, (u) => u === PROCESS_URL),
    urlOf(page),
  );
} finally {
  await accountant.close();
}

// B. Nhân viên garage: không có lối vào trên menu, mở thẳng URL thì bị chặn
const staff = await openAs({
  email: "staff@greenwayauto.vn",
  permissions: GARAGE,
});
try {
  const { page } = staff;
  await login(page);
  await page.getByTestId("ecosystem-node-sec-garage").waitFor();
  check(
    "B1 người không có trang Kế toán không thấy lối vào",
    (await sectionLabel(page).count()) === 0,
  );
  await page.goto(WEB + PROCESS_URL, { waitUntil: "domcontentloaded" });
  await page.getByText("403").first().waitFor();
  check(
    "B2 mở thẳng URL thì thấy 403, không có bước nào",
    (await page.getByTestId("process-step-documents").count()) === 0,
  );
} finally {
  await staff.close();
}

// C. Mobile: danh mục có dòng Quy trình đầu nhóm Kế toán, trang xếp một cột
const phone = await openAs({
  email: "ketoan@greenwayauto.vn",
  permissions: ALL,
  width: 390,
  height: 844,
});
try {
  const { page } = phone;
  await login(page);
  await page.getByRole("textbox", { name: "Tìm trang" }).waitFor();
  await page.getByRole("button", { name: "Tất cả" }).first().click();
  await page.getByTestId("mobile-catalog-search-input").waitFor();
  const entry = page
    .getByRole("button", { name: "Quy trình", exact: true })
    .first();
  await entry.waitFor();
  await entry.scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await page.screenshot({ path: SHOTS + "04-mobile-danh-muc.png" });
  await entry.click();
  check(
    "C1 mobile: dòng Quy trình trong danh mục mở trang quy trình",
    await waitUrl(page, (u) => u === PROCESS_URL),
    urlOf(page),
  );
  await waitProcessReady(page);
  const boxes = [];
  for (const id of STEPS) {
    boxes.push(await page.getByTestId(`process-step-${id}`).boundingBox());
  }
  check(
    "C2 mobile: các bước xếp dọc một cột",
    boxes.every(
      (b, i) => b && (i === 0 || (b.x === boxes[0].x && b.y > boxes[i - 1].y)),
    ),
  );
  await page.getByTestId("process-step-documents").scrollIntoViewIfNeeded();
  await page.screenshot({ path: SHOTS + "05-mobile-quy-trinh.png" });
} finally {
  await phone.close();
}

await browser.close();

// Hướng dẫn cho người dùng cuối; chỉ ghi ra khi mọi bước ở trên PASS, ảnh lấy từ chính lần chạy này.
const GUIDE_MD = `# Hướng dẫn: trang Quy trình Kế toán và mục "Tôi muốn…"

Ảnh chụp ngày ${new Date().toLocaleDateString("vi-VN")} từ lần chạy kiểm thử tự động đã đạt, trên môi trường thử (dữ liệu giả lập).

Ví dụ xuyên suốt: chị Lan (kế toán) cần mua văn phòng phẩm 2.000.000 đ và muốn sếp duyệt trước khi chi. Chị chưa biết phải vào menu nào.

## Giải thích trước khi bấm

| Bạn muốn | Làm ở đâu |
| --- | --- |
| Xem thứ tự công việc kế toán trong tháng | Bấm chữ **KẾ TOÁN** trên menu |
| Mở hoặc thu gọn các mục con của nhóm Kế toán | Bấm mũi tên bên phải chữ **KẾ TOÁN** |
| Tìm một việc cụ thể ("đề nghị thanh toán", "trích trước"…) | Bấm **Ctrl+K** rồi gõ, có dấu hay không dấu đều được |

Mỗi câu "Tôi muốn…" có một nhãn:

- **Có**: làm được trọn vẹn trên phần mềm.
- **Có một phần**: làm được một phần, phần còn lại ghi trong khung "Phần chưa làm được".
- **Chưa hỗ trợ**: phần mềm chưa có chức năng này, trang chỉ ghi cách làm tạm.

## 1. Mở trang Quy trình

Bấm chữ **KẾ TOÁN** trên menu bên trái (hoặc trên thanh menu ngang nếu bạn dùng giao diện menu trên). Trang **Kế toán · Quy trình** mở ra, phía trên là mục **Tôi muốn…**, phía dưới là **Các bước**.

Bấm ô **Kế toán** trên bản đồ ở Trang chủ cũng mở đúng trang này.

![Trang Quy trình Kế toán](01-trang-quy-trinh.png)

## 2. Đọc 6 bước và bấm thẻ để mở trang

Làm lần lượt từ Bước 1 tới Bước 6: Chứng từ, Phân loại, Cấn trừ, Hạch toán, Báo cáo, Khóa kỳ. Bấm một thẻ là mở đúng trang, đúng tab của bước đó. Ví dụ thẻ **Nhật ký chung (v2)** ở Bước 4 mở thẳng tab bút toán chờ duyệt.

- Biểu tượng quyển sách ở cuối thẻ mở hướng dẫn của trang đó.
- Thẻ có hình ổ khóa là trang bạn chưa có quyền; vẫn xem được hướng dẫn.
- Bước 6 **Khóa kỳ** ghi **Chưa hỗ trợ**: phần mềm chưa có chức năng khóa sổ, kết chuyển.
- **Thiết lập** là các danh mục khai báo một lần. **Bản cũ** chỉ để tra cứu số liệu cũ, không nhập mới ở đó.

![Bước 4 đến 6, Thiết lập và Bản cũ](01b-thiet-lap-ban-cu.png)

## 3. Tìm việc muốn làm bằng Ctrl+K

Chị Lan bấm **Ctrl+K** ở bất kỳ trang nào, gõ \`de nghi thanh toan\`. Dưới nhóm **TÔI MUỐN…** hiện câu **Tạo đề nghị mua hàng, dịch vụ để sếp duyệt**. Bấm vào câu đó (hoặc nhấn Enter).

![Ctrl+K tìm câu Tôi muốn](02-ctrl-k.png)

## 4. Làm theo các bước của câu đã chọn

Trang Quy trình mở ra và bung sẵn câu vừa chọn. Câu này có nhãn **Có một phần**:

- Mua cho xưởng dịch vụ: làm theo 3 bước ghi trên màn hình, rồi bấm **Mở Mua hàng Garage**.
- Khoản mua ngoài xưởng như văn phòng phẩm của chị Lan: phần mềm chưa có đề nghị thanh toán riêng. Khung **Phần chưa làm được** ghi cách làm tạm: xin duyệt ngoài phần mềm, chi xong thì ghi phiếu chi.

Muốn xem các câu khác, gõ vào ô **Tìm việc muốn làm…** ngay trên trang, hoặc bấm **Xem tất cả 14 việc**.

![Câu Tôi muốn đã bung](03-toi-muon.png)

## 5. Trên điện thoại

Bấm nút tròn ở giữa thanh dưới để mở **Danh mục phân hệ**, kéo tới nhóm **KẾ TOÁN** và bấm dòng **Quy trình** ở đầu nhóm.

![Dòng Quy trình trong danh mục](04-mobile-danh-muc.png)

Trang xếp các bước thành một cột, kéo xuống để xem lần lượt.

![Trang Quy trình trên điện thoại](05-mobile-quy-trinh.png)

## Khi bị chặn

| Bạn thấy | Nguyên nhân | Cách xử lý |
| --- | --- | --- |
| Trang báo **403** khi mở Quy trình Kế toán | Tài khoản không có quyền với trang nào của nhóm Kế toán | Nhờ quản trị cấp quyền |
| Thẻ có ổ khóa, ghi "Bạn chưa có quyền mở trang này" | Thiếu quyền với riêng trang đó | Nhờ quản trị cấp quyền; vẫn đọc được hướng dẫn của thẻ |
| Không thấy chữ KẾ TOÁN trên menu | Tài khoản không có trang kế toán nào | Như trên |

## Lưu ý

- Đợt này chỉ nhóm Kế toán có trang Quy trình. Các nhóm khác bấm tên nhóm vẫn mở, thu menu con như cũ.
- Trang Quy trình không hiện số việc đang tồn ở từng bước.
- Các việc chưa có trên phần mềm: trích trước doanh thu và chi phí, nhập số dư đầu kỳ, khóa sổ và kết chuyển cuối kỳ, đề nghị thanh toán cho khoản mua ngoài xưởng, một hộp duyệt chung cho sếp (hiện sếp duyệt trong từng danh sách).
`;

if (results.some((ok) => !ok)) {
  console.error("E2E FAILED");
  process.exit(1);
}
writeFileSync(SHOTS + "HUONG-DAN-QUY-TRINH-KE-TOAN.md", GUIDE_MD);
console.log(`ALL ${results.length} E2E CHECKS PASSED`);
