// E2E: tab Phiếu dịch vụ (/cases-garage?tab=cases) mở ra lọc sẵn Kỳ là tháng này, mọi trạng thái
// (phiếu hủy xếp cuối, KINDU-6578); đổi nhóm trạng thái vẫn giữ; gỡ bộ lọc rồi đổi nhóm thì không tự bật lại;
// URL đã có query của bảng và tab OJ thì không áp. Sang tháng mới (giả lập đồng hồ trình duyệt từ
// 23:59 ngày cuối tháng trước) thì khoảng ngày tự đổi sang tháng mới, cả khi URL đã lưu. Chỉ đọc.
// Cấu hình: E2E_WEB_URL, E2E_API_URL, E2E_PASSWORD (bắt buộc), E2E_ADMIN_EMAIL.
// Chạy: bun run e2e:garage-cases-default-filter
import { mkdirSync } from "node:fs";
import {
  SHOTS,
  WEB,
  makeChecker,
  openBrowser,
  requireEnv,
} from "./file-attachments-helpers.mjs";

requireEnv();
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "ai-test-admin@example.com";
const OUT = `${SHOTS}garage-cases-default-filter/`;
mkdirSync(OUT, { recursive: true });
const { state, check } = makeChecker();
const { browser, page } = await openBrowser({ email: EMAIL });

const pad = (n) => String(n).padStart(2, "0");
/** Trọn tháng cách tháng hiện tại `offset` tháng. */
const monthOf = (offset) => {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0);
  const key = `${first.getFullYear()}-${pad(first.getMonth() + 1)}`;
  return { key, from: `${key}-01`, to: `${key}-${pad(last.getDate())}` };
};
const RANGE = monthOf(0);
const PREVIOUS = monthOf(-1);
const sameRange = (range, month) =>
  range?.from === month.from && range?.to === month.to;

/** Chạy `action`, trả tham số và dữ liệu của lần gọi danh sách phiếu ngay sau đó. */
const nextList = async (action, accept = () => true) => {
  const wait = page.waitForResponse(
    (r) =>
      new URL(r.url()).pathname.endsWith("/api/v2/cases-garage") &&
      r.request().method() === "GET" &&
      accept(new URL(r.url()).searchParams.get("date_ranges") ?? ""),
    { timeout: 45000 },
  );
  await action();
  const response = await wait;
  const params = new URL(response.url()).searchParams;
  const parse = (key) => JSON.parse(params.get(key) ?? "{}");
  const body = await response.json();
  return {
    range: parse("date_ranges").periodDate,
    received: parse("date_ranges").caseDate,
    status: parse("column_operators").statusName,
    group: parse("column_filters").statusTab,
    items: (body.data ?? body).items ?? [],
  };
};
const open = (search, accept) =>
  nextList(
    () =>
      page.goto(`${WEB}/cases-garage?${search}`, {
        waitUntil: "domcontentloaded",
      }),
    accept,
  );
const isDefault = ({ range, status }) => sameRange(range, RANGE) && !status;
const isEmpty = ({ range, status }) => !range && !status;
const pickGroup = async (label) => {
  await page.locator('button[aria-label="Chế độ xem"]:visible').first().click();
  await page.getByRole("option", { name: label, exact: true }).first().click();
};

try {
  const first = await open("tab=cases");
  check("A1 mặc định: Kỳ là tháng này, không lọc trạng thái", isDefault(first));
  check(
    "A2 phiếu hủy (nếu có) nằm sau mọi phiếu khác",
    first.items.findLastIndex((item) => item.status !== "CANCELLED") <
      (first.items.findIndex((item) => item.status === "CANCELLED") + 1 ||
        Infinity),
    `${first.items.length} phiếu`,
  );
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}default.png` });

  const completed = await nextList(() => pickGroup("Kết thúc"));
  check(
    "B1 chọn nhóm Kết thúc: gửi nhóm và giữ bộ lọc mặc định",
    isDefault(completed) && completed.group?.[0] === "completed",
  );
  check(
    "B2 kết quả chỉ có phiếu Kết thúc",
    completed.items.every((item) => item.status === "COMPLETED"),
    `${completed.items.length} phiếu`,
  );

  const linked = await open("tab=cases&cases.q=PDV");
  check("C1 URL đã có query của bảng thì không áp mặc định", isEmpty(linked));
  const regrouped = await nextList(() => pickGroup("Báo giá"));
  check("C2 đổi nhóm sau đó cũng không bật lại", isEmpty(regrouped));

  check("D1 tab OJ không áp mặc định", isEmpty(await open("tab=oj")));

  const saved = `tab=cases&cases.q=PDV&cases.dr=periodDate:${PREVIOUS.from},${PREVIOUS.to}`;
  const reopened = await open(`${saved}&cases.month=${PREVIOUS.key}`, (dates) =>
    dates.includes(RANGE.from),
  );
  check(
    "E1 URL lưu từ tháng trước, đang bám theo tháng: đổi sang tháng này",
    sameRange(reopened.range, RANGE) &&
      page.url().includes(`cases.month=${RANGE.key}`),
  );
  check(
    "E2 khoảng tự chọn của tháng trước thì giữ",
    sameRange((await open(saved)).range, PREVIOUS),
  );

  const legacy = await open(saved.replace("periodDate", "caseDate"));
  check(
    "E3 URL cũ lọc theo Ngày tiếp nhận vẫn chạy như cũ",
    sameRange(legacy.received, PREVIOUS) && !legacy.range,
  );

  await page.clock.install({
    time: new Date(`${PREVIOUS.to}T23:59:00+07:00`),
  });
  const before = await open("tab=cases");
  check(
    "F1 23:59 ngày cuối tháng: lọc tháng đó",
    sameRange(before.range, PREVIOUS),
  );
  const after = await nextList(
    () => page.clock.fastForward("02:00"),
    (dates) => dates.includes(RANGE.from),
  );
  check(
    "F2 qua nửa đêm, không tải lại trang: tự sang tháng mới",
    isDefault(after),
  );
  await page.screenshot({ path: `${OUT}rollover.png` });
} catch (error) {
  await page.screenshot({ path: `${OUT}error.png` }).catch(() => {});
  check("Chạy hết kịch bản", false, String(error).slice(0, 300));
} finally {
  await browser.close();
}
console.log(state.failed ? `\n${state.failed} FAIL` : "\nALL PASS");
process.exit(state.failed ? 1 : 0);
