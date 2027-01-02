// Cách đi tới từng ảnh của hướng dẫn Kế toán. Khóa là `<lưu đồ>/<bước>`.
// Mỗi cảnh nhận chữ thật của nút (`l.<tên>`, lấy từ từ điển) nên đổi tên nút thì cảnh vẫn chạy và ảnh tự mới.
// `shot(id, [chỗ bấm…], tùy chọn)`: số chỗ bấm phải khớp `marks` khai báo trong dữ liệu lưu đồ.
const exact = (name) => ({ name, exact: true });
const button = (page, name) => page.getByRole("button", exact(name));
// Menu bên trái và tab cửa sổ có thể trùng tên với tab của trang: tab của trang luôn nằm sau trong DOM.
const tab = (page, name) => {
  const starts = new RegExp(`^${name}`);
  return page.getByRole("tab", { name: starts }).or(page.getByRole("button", { name: starts })).filter({ visible: true }).last();
};
const parent = (locator) => locator.locator("xpath=..");
const row = (page, text) => page.locator("tbody tr:visible").filter({ hasText: text }).first();
const dialog = (page) => page.getByRole("dialog").filter({ visible: true }).last();
const field = (scope, label) => scope.getByText(label, { exact: false }).filter({ visible: true }).first();

const syncInvoices = (direction) => async ({ page, open, shot, l }) => {
  await open(`/erp-invoices?tab=${direction}`, direction === "out" ? "125" : "88");
  await shot("list", [tab(page, l.tab), button(page, l.sync).first()]);
  await button(page, l.sync).first().click();
  const panel = dialog(page);
  await shot("sync", [parent(panel.getByText(l.source, exact(l.source)).first()), parent(panel.getByText(/^Tháng \d+\/\d+$/).last()), panel.getByRole("button", exact(l.start))]);
};

const NO_CATEGORY = "-- Chọn phân loại hóa đơn --";
const openInvoice = async ({ page, open, shot, l }, direction, no) => {
  await open(`/erp-invoices?tab=${direction}`, no);
  const view = row(page, no).getByRole("button", exact(l.view));
  await shot("open", [view], { show: [row(page, no).locator("td").nth(4)] });
  await view.click();
  await dialog(page).getByText(l.category).first().waitFor();
  return dialog(page);
};
const classifySales = async (scene) => {
  const { page, shot, l } = scene;
  const panel = await openInvoice(scene, "out", "125");
  const edit = panel.getByText(l.edit, { exact: true }).first();
  await shot("edit", [edit], { show: [panel.getByText(/: 125/).first()] });
  await edit.click();
  await panel.getByText(NO_CATEGORY).first().click();
  await page.getByText("SALE_SERVICE").last().click();
  const save = panel.getByRole("button", exact(l.save)).last();
  await shot("category", [parent(panel.getByText("Dịch vụ sửa chữa & Garage").last()), save]);
};
const classifyPurchase = async (scene) => {
  const panel = await openInvoice(scene, "in", "88");
  await scene.shot("category", [parent(panel.getByText(NO_CATEGORY).first())], { show: [panel.getByText(scene.l.category).first()] });
};

const netoff = (source, text, id) => async ({ page, open, shot, l }) => {
  await open(`/cashflow-management?tab=${source}`, text);
  const line = row(page, text);
  await line.hover();
  const view = line.getByRole("button", exact(l.view)).first();
  await shot("list", [tab(page, l.tab), view], { hover: line });
  await open(`/cashflow-management?tab=${source}&open=${id}`);
  const distribute = dialog(page).getByRole("button", exact(l.distribute));
  await distribute.waitFor();
  await shot("distribute", [distribute], { show: [dialog(page).getByText("MST").first()] });
  await distribute.click();
  const submit = dialog(page).getByRole("button", exact(l.submit)).last();
  const amount = dialog(page).getByRole("textbox").filter({ visible: true }).first();
  await submit.waitFor();
  await shot("submit", [amount, submit], { show: [page.getByText("Đang chọn").last()] });
};

const statement = async ({ page, open, shot, l }) => {
  await open("/cashflow-management?tab=bank", "FT27006001");
  const create = button(page, l.create);
  await parent(create).getByRole("button").last().click();
  const item = page.getByRole("menuitem", { name: l.import }).or(page.getByText(l.import, { exact: true })).first();
  await shot("menu", [tab(page, l.tab), item], { show: [create] });
  await item.click();
  const panel = dialog(page);
  const account = panel.getByRole("combobox").first();
  await account.click();
  await page.getByRole("option").first().click();
  await panel.locator("input[type=file]").setInputFiles({ name: "sao-ke-mau.xlsx", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", buffer: Buffer.from("mau") });
  const check = panel.getByRole("button", exact(l.check));
  await shot("file", [account, panel.getByText("sao-ke-mau.xlsx").first(), check]);
  await check.click();
  const confirm = panel.getByRole("button", { name: /Import\s+\d+/ });
  await confirm.waitFor();
  await shot("confirm", [confirm], { show: [panel.getByText("ABC thanh toan HD 125").filter({ visible: true }).first()] });
};

const voucher = async ({ page, open, shot, l }) => {
  await open("/cashflow-management?tab=cash", "CASH-20270106-001");
  await shot("list", [tab(page, l.tab), button(page, l.create)]);
  await button(page, l.create).click();
  const panel = dialog(page);
  const payment = parent(panel.getByText(l.payment, { exact: true }).first());
  await payment.click();
  const amount = panel.getByLabel(l.amount).first();
  await amount.fill("2200000");
  await shot("form", [payment, amount, panel.getByRole("combobox").first()]);
  await shot("save", [panel.getByRole("button", exact(l.save))]);
};

const classifyCashflow = async ({ page, open, shot, l }) => {
  await open("/cashflow-management?tab=bank&open=tx-in");
  await page.getByText("FT27006001").last().waitFor();
  // Hàng trong bảng cũng có nút này nhưng chỉ là biểu tượng
  const edit = page.getByText(l.edit, { exact: true }).filter({ visible: true }).last();
  await edit.waitFor();
  await shot("open", [edit], { show: [page.getByText("Giao dịch FT27006001").last()] });
  await edit.click();
  const save = button(page, l.save).filter({ visible: true }).last();
  await save.waitFor();
  await shot("form", [field(dialog(page), l.purpose), field(dialog(page), l.branch)]);
  await shot("save", [save]);
};

const debts = (side, text) => async ({ page, open, shot, l }) => {
  await open(`/invoice-debts?tab=${side}`, text);
  const partner = row(page, text).getByText(text).first();
  await shot("list", [tab(page, l.tab), partner], { show: [row(page, text).locator("td").nth(5)] });
  await row(page, text).getByText(/\d+\s*HĐ/).click();
  await page.getByText("MST: 0300").filter({ visible: true }).last().waitFor();
  await shot("detail", [null]);
};

const createJournal = async ({ page, open, shot, l }) => {
  await open("/journal-entries-finance?tab=pending", "125-C27TAA");
  await shot("list", [button(page, l.create).first()]);
  await button(page, l.create).first().click();
  const panel = dialog(page);
  await shot("form", [panel.getByRole("combobox").first(), parent(panel.getByText("Chọn khoảng ngày").last()), panel.getByRole("button", exact(l.run))]);
};
const openJournal = async ({ page, open, l }, view) => {
  await open("/journal-entries-finance?tab=pending", "125-C27TAA");
  const line = row(page, "125-C27TAA");
  await line.hover();
  return line.getByRole("button", exact(view ?? l.view)).last();
};
const journalDrawer = async (scene) => {
  await (await openJournal(scene, "Xem chi tiết")).click();
  const panel = dialog(scene.page);
  await panel.getByRole("button", exact("Duyệt")).waitFor().catch(() => {});
  return panel;
};
const checkJournal = async (scene) => {
  const { page, shot, l } = scene;
  const view = await openJournal(scene);
  await shot("list", [tab(page, l.tab), view], { hover: row(page, "125-C27TAA") });
  await view.click();
  const title = dialog(page).getByText(l.diagram).first();
  await title.waitFor();
  await shot("diagram", [title], { show: [dialog(page).getByText("Tổng").last()] });
};
const approveJournal = async (scene) => {
  const panel = await journalDrawer(scene), { page, shot, l } = scene;
  const approve = panel.getByRole("button", exact(l.approve));
  await shot("button", [approve]);
  await approve.click();
  const confirm = page.getByRole("alertdialog").or(page.getByRole("dialog")).last().getByRole("button", exact(l.approve));
  await shot("confirm", [confirm]);
};
const fixJournal = async (scene) => {
  const panel = await journalDrawer(scene), { shot, l } = scene;
  await shot("buttons", [panel.getByRole("button", exact(l.remove)), null, null], { show: [panel.getByRole("button", exact(l.reject))] });
};

const report = async ({ page, open, shot, l }) => {
  await open("/financial-statements-finance?tab=trial-balance", "Phải thu của khách hàng");
  await shot("trial-balance", [tab(page, l.trialBalance)], { show: [row(page, "131").locator("td").nth(6)] });
  await tab(page, l.b02).click();
  await page.getByText("Doanh thu thuần").first().waitFor();
  await shot("b02", [tab(page, l.b02)], { show: [page.getByText("10.000.000").first()] });
};

export const SCENES = {
  "sales/get": syncInvoices("out"),
  "sales/classify": classifySales,
  "sales/statement": statement,
  "sales/netoff": netoff("bank", "FT27006001", "tx-in"),
  "sales/debts": debts("customers", "Công ty ABC (mẫu)"),
  "purchase/get": syncInvoices("in"),
  "purchase/classify": classifyPurchase,
  "purchase/netoff": netoff("bank", "FT27006002", "tx-out"),
  "purchase/debts": debts("suppliers", "Công ty Sao Mai (mẫu)"),
  "cash/statement": statement,
  "cash/voucher": voucher,
  "cash/classify": classifyCashflow,
  "cash/netoff": netoff("cash", "CASH-20270106-001", "tx-cash"),
  "posting/create": createJournal,
  "posting/check": checkJournal,
  "posting/fix": fixJournal,
  "posting/approve": approveJournal,
  "posting/report": report,
};
