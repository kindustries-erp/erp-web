// Dùng chung cho hai kịch bản đối soát trên web: xem lại một lần ghi, so sánh hai lần ghi ở ngăn Lịch sử.
const flat = (text) => text.replace(/\s+/g, " ").trim();
const openDrawer = (page, title) =>
  page.getByRole("dialog").filter({ hasText: title }).last();
const close = async (page, drawer) => {
  await page.keyboard.press("Escape");
  await drawer.waitFor({ state: "hidden" });
};

/** Mở menu của lần ghi, bấm Xem. `count`: số thay đổi vừa ghi. Trả chữ trong bảng. */
export async function viewBatch({ page, flow, row, count }) {
  await row.getByRole("button").last().click();
  const view = page.getByText("Xem", { exact: true }).last();
  await flow.shot(page, "B", "view", [[view, "Mở menu của lần ghi, bấm Xem"]]);
  await view.click();
  const drawer = openDrawer(page, /Lần ghi \d/);
  await drawer.getByText("Trước khi ghi", { exact: true }).first().waitFor();
  const lines = drawer.locator("tbody tr");
  await lines.first().waitFor();
  await page.waitForTimeout(500);
  const text = flat(await drawer.innerText());
  await flow.shot(page, "B", "view", [], { show: [drawer], maxWidth: 1440 });
  flow.check(
    "B",
    `Xem lại lần ghi: đủ ${count} thay đổi, có giá trị trước khi ghi và đã ghi`,
    (await lines.count()) === count && text.includes("Đã ghi"),
    text.slice(0, 300),
  );
  await close(page, drawer);
  return text;
}

/** Tích hai lần ghi mới nhất rồi so sánh (lần hoàn tác với lần ghi). */
export async function compareLatestTwo({ page, flow, rows }) {
  for (const i of [0, 1]) await rows.nth(i).getByRole("checkbox").click();
  const button = page.getByRole("button", { name: "So sánh 2 lần" });
  await flow.shot(page, "B", "compare", [
    [rows.nth(0).getByRole("checkbox"), "Tích hai lần ghi"],
    [button, "Bấm So sánh 2 lần"],
  ]);
  await button.click();
  const drawer = openDrawer(page, "So sánh hai lần ghi");
  await drawer.getByText("Chênh lệch", { exact: true }).first().waitFor();
  await drawer.locator("tbody tr").first().waitFor();
  await page.waitForTimeout(500);
  const text = flat(await drawer.innerText());
  await flow.shot(page, "B", "compare", [], {
    show: [drawer],
    maxWidth: 1440,
  });
  await close(page, drawer);
  return text;
}
