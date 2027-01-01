// Phần G của invoice-drawer-v2.e2e.mjs: kiểm bên bán/bên mua, thanh PDF gốc và chụp trang lưu đồ.
import { PDF, WEB } from "./file-attachments-helpers.mjs";
import { newSharpPage } from "./flow-page.mjs";

const SUPPLIER = "Công ty TNHH Phụ tùng Minh Phát (mẫu)";
const COMPANY = "Công ty CP Ô tô Sao Mai (mẫu)";

/** Thay giá trị thật của hóa đơn bằng dữ liệu mẫu; ai trong mạng Tailscale cũng mở được trang lưu đồ. */
const samplePairs = (inv) =>
  [
    [inv.sellerName, SUPPLIER],
    [inv.sellerTaxCode, "0100000001"],
    [inv.sellerAddress, "Số 1 đường Mẫu, Hà Nội"],
    [inv.buyerName, COMPANY],
    [inv.buyerTaxCode, "0100000002"],
    [inv.buyerAddress, "Số 2 đường Mẫu, TP Hồ Chí Minh"],
    [inv.lookupCode, "MAUTRACUU01"],
    ...(inv.items ?? []).map((item, i) => [
      item.description,
      `Phụ tùng mẫu ${i + 1}`,
    ]),
  ]
    .filter(([real]) => real)
    .map(([real, sample]) => [JSON.stringify(real).slice(1, -1), sample])
    .sort((a, b) => b[0].length - a[0].length);

const useSampleData = async (page, invoices) => {
  const pairs = invoices.flatMap(samplePairs);
  await page.route(
    (url) =>
      url.pathname.startsWith("/api/v2/") &&
      invoices.some((inv) => url.pathname.includes(inv.id)),
    async (route) => {
      if (route.request().method() !== "GET") return route.fallback();
      const response = await route.fetch();
      let body = await response.text();
      for (const [real, sample] of pairs) body = body.replaceAll(real, sample);
      await route.fulfill({ response, body });
    },
  );
};

const seen = (locator, timeout = 20000) =>
  locator
    .first()
    .waitFor({ timeout })
    .then(() => true)
    .catch(() => false);

export async function captureInvoiceDrawerGuide({
  browser,
  page: loggedIn,
  flow,
  fetchInvoice,
  ids,
}) {
  const page = await newSharpPage(browser, loggedIn);
  await page.setViewportSize({ width: 1440, height: 900 });
  const drawer = page.locator('[role="dialog"]').last();
  const tab = (name) => drawer.getByRole("tab", { name }).first();
  const right = drawer.getByTestId("drawer-desktop-right-panel");
  const open = async (id) => {
    await page.goto(
      `${WEB}/invoices-finance?overlay=${encodeURIComponent(`invoice:${id}`)}`,
      { waitUntil: "domcontentloaded" },
    );
    await tab(/Dòng hàng/).waitFor({ timeout: 60000 });
    // Bảng hóa đơn phía sau là dữ liệu thật
    await page.addStyleTag({
      content:
        "table:not([role=dialog] table){filter:blur(8px)!important}[role=dialog] iframe{visibility:hidden}",
    });
  };

  try {
    const missing = await fetchInvoice(ids.missing);
    const ready = await fetchInvoice(ids.ready);
    const noEntry = await fetchInvoice(ids.noEntry);
    await useSampleData(page, [missing, ready, noEntry]);

    // ── A. Ai bán, ai mua ──
    await open(missing.id);
    const seller = drawer.getByTestId("invoice-party-seller");
    const buyer = drawer.getByTestId("invoice-party-buyer");
    await seller.getByText(SUPPLIER).waitFor();
    flow.check(
      "A",
      "G1 tiêu đề ghi chiều hóa đơn, dòng dưới ghi nhà cung cấp",
      (await seen(drawer.getByText(`Hóa đơn mua vào: ${missing.invoiceNo}`))) &&
        (await seen(drawer.getByText(`Nhà cung cấp: ${SUPPLIER}`))),
    );
    flow.check(
      "A",
      "G2 bên bán là nhà cung cấp, bên mua là công ty mình",
      (await seller.innerText()).includes("0100000001") &&
        (await buyer.innerText()).includes(COMPANY) &&
        (await drawer.getByText("Công ty mình", { exact: true }).count()) === 1,
    );
    await flow.shot(page, "A", "parties", [
      [null, "Đọc tiêu đề trên cùng: mua vào hay bán ra"],
      [seller, "Xem Bên bán ở nửa trái"],
    ]);
    await flow.shot(page, "A", "parties", [[buyer, "Xem Bên mua ở nửa phải"]]);
    const partiesBody = drawer
      .getByTestId("drawer-section-body-wrapper")
      .filter({ has: page.getByTestId("invoice-party-seller") });
    const partiesToggle = drawer
      .getByTestId("drawer-section-toggle-btn")
      .first();
    await partiesToggle.click();
    flow.check(
      "A",
      "G2b một nút thu gọn ẩn cả hai bên",
      (await partiesBody.getAttribute("aria-hidden")) === "true" &&
        (await partiesBody.getByTestId("invoice-party-buyer").count()) === 1,
    );
    await partiesToggle.click();
    await page.waitForTimeout(500);
    const subTabs = ["Dòng hàng", "Hạch toán", "Chứng từ liên kết"];
    const tabRow = await Promise.all(
      [...subTabs, "Tài liệu & PDF"].map((name) =>
        tab(new RegExp(name)).boundingBox(),
      ),
    );
    flow.check(
      "A",
      "G3 bốn tab con nằm trên một hàng, không còn hàng nút thứ hai",
      new Set(tabRow.map((box) => Math.round(box.y))).size === 1 &&
        (await drawer.getByRole("tab").count()) === 7,
      `${await drawer.getByRole("tab").count()} tab`,
    );
    await flow.shot(page, "A", "lines", [
      [tab(/Dòng hàng/), "Bấm Dòng hàng để xem hàng hóa, dịch vụ"],
      [tab(/Hạch toán/), "Bấm Hạch toán để xem bút toán"],
      [tab(/Chứng từ liên kết/), "Bấm Chứng từ liên kết để xem sơ đồ"],
    ]);
    const order = (await right.innerText()).toLowerCase();
    flow.check(
      "A",
      "G4 cột phải: công nợ đứng trước thông tin chung, không lặp tên đối tác",
      order.indexOf("giá trị & công nợ") >= 0 &&
        order.indexOf("giá trị & công nợ") < order.indexOf("thông tin chung") &&
        !order.includes(SUPPLIER.toLowerCase()),
    );
    await flow.shot(page, "A", "debt", [
      [right.getByText("Còn lại").first(), "Xem số Còn lại"],
    ]);

    await tab(/^Hạch toán/).click();
    const expected = drawer.getByTestId("classification-accounts");
    const entry = drawer.getByRole("table", { name: "Bút toán hạch toán" });
    await entry.waitFor();
    flow.check(
      "A",
      "G4b có bút toán: chỉ hiện bút toán thật, không lặp tài khoản dự kiến",
      (await expected.count()) === 0,
    );
    await flow.shot(page, "A", "accounting", [
      [tab(/^Hạch toán/), "Bấm Hạch toán"],
      [entry.locator("thead"), "Đã có bút toán: xem từng dòng Nợ, Có"],
    ]);
    await open(noEntry.id);
    await tab(/^Hạch toán/).click();
    await expected.waitFor();
    flow.check(
      "A",
      "G4c chưa có bút toán: tài khoản dự kiến ở tab Hạch toán, không có ở cột phải",
      (await seen(drawer.getByText("Hóa đơn chưa có bút toán"))) &&
        (await expected.count()) === 1 &&
        (await right.getByTestId("classification-accounts").count()) === 0,
    );
    await flow.shot(page, "A", "accounting", [
      [expected, "Chưa có bút toán: xem tài khoản sẽ dùng"],
    ]);
    await open(missing.id);

    // ── B. PDF gốc ──
    const pdfLink = right.getByRole("button", { name: "Tải lỗi" });
    await flow.shot(page, "B", "status", [
      [pdfLink, "Bấm trạng thái ở dòng PDF gốc"],
    ]);
    await pdfLink.click();
    const bar = drawer.getByText("PDF gốc", { exact: true });
    const download = drawer.getByRole("button", { name: "Tải PDF gốc" });
    await download.waitFor();
    await page.waitForTimeout(600);
    flow.check(
      "B",
      "G5 mở đúng tab Tài liệu & PDF, có thanh PDF gốc, cột phải vẫn mở",
      (await tab(/Tài liệu & PDF/).getAttribute("aria-selected")) === "true" &&
        (await bar.count()) > 0 &&
        (await right.getAttribute("aria-hidden")) === "false" &&
        (await right.boundingBox()).width > 200,
    );
    const collapse = drawer.getByRole("button", {
      name: "Thu gọn cột thông tin phải",
    });
    await flow.shot(page, "B", "side", [
      [collapse, "Cần PDF rộng hơn: bấm mũi tên ở đầu drawer"],
    ]);
    await collapse.click();
    await page.waitForTimeout(600);
    const hiddenOnPdf = await right.getAttribute("aria-hidden");
    await tab(/Dòng hàng/).click();
    const hiddenOnLines = await right.getAttribute("aria-hidden");
    await tab(/Tài liệu & PDF/).click();
    await drawer
      .getByRole("button", { name: "Mở rộng cột thông tin phải" })
      .click();
    await page.waitForTimeout(600);
    flow.check(
      "B",
      "G5b thu gọn một lần thì mọi tab con cùng thu gọn, bấm lại là mở",
      hiddenOnPdf === "true" &&
        hiddenOnLines === "true" &&
        (await right.getAttribute("aria-hidden")) === "false",
    );
    const upload = drawer.locator("input[type=file]").first();
    const uploadBox = drawer.getByText("Tải lên PDF gốc", { exact: true });
    await flow.shot(page, "B", "download", [
      [download, "Bấm Tải PDF gốc để hệ thống lấy lại từ cổng"],
    ]);
    await flow.shot(page, "B", "upload", [
      [uploadBox, "Bấm Tải lên PDF gốc, chọn tệp PDF trong máy"],
    ]);
    // Giả lập máy chủ nhận tệp: hóa đơn trên DB không bị đổi PDF gốc.
    await page.route(/\/original-pdf\/invoices\/[^/]+\/manual-upload/, (r) =>
      r.fulfill({ status: 201, json: { data: { success: true } } }),
    );
    const reload = page
      .waitForResponse(
        (r) =>
          r.request().method() === "GET" &&
          r.url().endsWith(`/invoices/${missing.id}/attachments`),
        { timeout: 15000 },
      )
      .then(() => true)
      .catch(() => false);
    await upload.setInputFiles({
      name: "hoa-don-mau.pdf",
      mimeType: "application/pdf",
      buffer: PDF,
    });
    flow.check(
      "B",
      "G6 tải lên xong thì danh sách tệp tự đọc lại (giả lập máy chủ nhận tệp)",
      await reload,
    );

    await open(ready.id);
    await tab(/Tài liệu & PDF/).click();
    const original = drawer
      .locator("li")
      .filter({ hasText: /PDF gốc ·/ })
      .first();
    await original.waitFor();
    const fileName = (await original.innerText()).split("\n")[0].trim();
    flow.check(
      "B",
      "G7 tệp gốc có nhãn PDF gốc và được mở sẵn",
      await seen(
        drawer
          .locator(`iframe[title="${fileName}"]`)
          .or(drawer.getByText(fileName, { exact: true }).nth(1)),
      ),
      fileName,
    );
    // Tên tệp có thể chứa MST thật
    await page.addStyleTag({
      content: "li:not(:has(+ *)) p:first-child{filter:blur(6px)!important}",
    });
    await page.waitForTimeout(600);
    await flow.shot(page, "B", "read", [
      [original, "Xem tệp có nhãn PDF gốc, đang mở sẵn bên phải"],
    ]);

    await page.setViewportSize({ width: 390, height: 844 });
    await open(ready.id);
    await tab(/Tài liệu & PDF/).click();
    await download.or(drawer.getByText("Tải lại PDF gốc")).first().waitFor();
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    flow.check("B", "G8 điện thoại không tràn ngang", overflow <= 0, overflow);
    await page.screenshot({
      path: new URL(
        "./.artifacts/invoice-drawer-pdf-mobile.png",
        import.meta.url,
      ).pathname,
    });
  } catch (error) {
    flow.check("B", "G chạy hết kịch bản", false, error?.message);
    await flow.shotError(page);
  }
}
