// E2E tìm theo số và chat "Hỏi về dòng tiền" ở /cashflow-management, KINDU-6797. CHỈ ĐỌC.
// Phần 1 kiểm trên dữ liệu thật của DB dev/demo, không chụp ảnh. A: ô tìm kiếm. B: chat, drawer, mobile 390x844.
// Phần 2 chụp ảnh hướng dẫn: danh sách và câu trả lời thay bằng số mẫu (page.route) để ảnh không lộ dữ liệu khách.
// Trang: e2e/.artifacts/cashflow-question-guide/index.html. Biến môi trường: E2E_PASSWORD (bắt buộc).
// Chạy: bun run e2e:cashflow-question
import {
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { findWorkingMonth } from "./e2e-working-month.mjs";
import { FLOWS } from "./cashflow-question.flows.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "cashflow-question-guide",
  title: "Sao kê và sổ quỹ: tìm theo số và hỏi đáp",
  web: WEB,
  flows: FLOWS,
  checker: makeChecker(),
  dataNote:
    "Kịch bản chỉ đọc, kiểm trên dữ liệu của môi trường thử. Ảnh dùng số liệu mẫu.",
});
if (flow.rebuild) process.exit(await flow.finish());
requireEnv();

const BASE = "/api/v2/cashflow-vouchers-management";
const ADMIN = "ai-test-admin@example.com";
const unwrap = (json) => json?.data ?? json;
const vn = (n) => Number(n).toLocaleString("vi-VN");
const call = apiCall(await apiLogin(ADMIN));
const list = async (params) =>
  unwrap(
    (
      await call(
        "GET",
        `${BASE}?${new URLSearchParams({ page: 1, ...params })}`,
      )
    ).body,
  );

const isList = (r) => new URL(r.url()).pathname === BASE;
const isAsk = (r) => new URL(r.url()).pathname === `${BASE}/ask`;
const searchBox = (p) => p.getByPlaceholder(/^Tìm số tiền, số hóa đơn/);
const launcher = (p) => p.getByRole("button", { name: "Hỏi về dòng tiền" });
const question = (p) => p.getByPlaceholder(/^Ví dụ: 12\.500\.000/);
const answerCard = (p) => p.getByTestId("cashflow-question-line").last();

const openList = async (p) => {
  const loaded = p.waitForResponse(isList);
  await p.goto(`${WEB}/cashflow-management?tab=bank`);
  await loaded;
  // Gõ trước khi bảng dựng xong thì chữ trong ô tìm bị mất
  await p.locator("tbody tr td").nth(3).waitFor();
};
const search = async (p, text) => {
  const done = p.waitForResponse(
    (r) => isList(r) && new URL(r.url()).searchParams.get("search") === text,
  );
  await searchBox(p).fill(text);
  return unwrap(await (await done).json());
};
const ask = async (p, text) => {
  const done = p.waitForResponse(isAsk);
  await question(p).fill(text);
  await question(p).press("Enter");
  return unwrap(await (await done).json());
};

/** Mã hiện trên bảng và drawer. */
const codeOf = (r) => r.referenceNumber || r.voucherCode;
/** Drawer chi tiết (khung chat cũng là dialog nên phải tìm theo tiêu đề). */
const detailOf = (p, r) =>
  p
    .getByText(`Giao dịch ${codeOf(r)}`, { exact: true })
    .locator("visible=true")
    .first();
/** Dòng ngân hàng gần đây có số tiền xuất hiện đúng một lần trong 100 dòng, đủ 6 chữ số. */
const pickRow = async () => {
  const { items } = await list({ sourceType: "BANK", pageSize: 100 });
  const count = (a) => items.filter((r) => r.amount === a).length;
  return items.find((r) => r.amount >= 100_000 && count(r.amount) === 1);
};

async function checkSearch(p, row) {
  await openList(p);
  const dots = vn(row.amount);
  const has = (res) => res.items.some((r) => r.id === row.id);
  const spellings = [dots, dots.replace(/\./g, ","), String(row.amount)];
  const found = [];
  for (const text of spellings) found.push(has(await search(p, text)));
  flow.check(
    "A",
    "A1 Ba cách viết số tiền đều ra dòng cần tìm",
    found.every(Boolean),
  );
  const exact = await search(p, `"${row.amount}"`);
  flow.check(
    "A",
    "A2 Số trong ngoặc kép ra dòng đúng bằng số đó",
    has(exact) &&
      exact.items.every(
        (r) =>
          r.amount === row.amount ||
          JSON.stringify(r).includes(String(row.amount)),
      ),
  );
  const word = await search(p, row.voucherCode);
  flow.check("A", "A3 Tìm theo mã giao dịch vẫn như cũ", has(word));
}

async function checkChat(p, row) {
  const [, m, d] = row.transDate.split("-");
  await launcher(p).click();
  const one = await ask(p, row.voucherCode);
  await answerCard(p).waitFor();
  flow.check(
    "B",
    "B1 Hỏi theo mã ra đúng một dòng kèm kết luận về hóa đơn",
    one.type === "LINE" && one.line.id === row.id && one.line.verdict,
    one.line?.verdict,
  );
  const dated = await ask(
    p,
    `Khoản ${vn(row.amount)} ngày ${d}/${m} đã gắn hóa đơn chưa?`,
  );
  const lines = dated.type === "LINE" ? [dated.line] : (dated.choices ?? []);
  flow.check(
    "B",
    "B2 Hỏi số tiền và ngày: mọi dòng trả về khớp cả hai",
    lines.some((l) => l.id === row.id) &&
      lines.every(
        (l) => l.amount === row.amount && l.transDate.endsWith(`${m}-${d}`),
      ),
  );
  // KINDU-6872: số trần từng làm API lỗi `lower(numeric)`; mọi cách viết phải ra cùng kết quả.
  const raw = String(row.amount);
  const dots = vn(row.amount);
  const answers = [];
  for (const text of [
    dots,
    raw,
    dots.replaceAll(".", ","),
    dots.replaceAll(".", " "),
    `${raw}.00`,
    `${raw}đ`,
  ]) {
    const a = await ask(p, text);
    answers.push(
      JSON.stringify(a.line?.id ?? a.choices?.map((c) => c.id) ?? a),
    );
  }
  flow.check(
    "B",
    "B2b Sáu cách viết số tiền ra cùng kết quả",
    new Set(answers).size === 1 && answers[0].includes(row.id),
  );
  const many = await ask(p, `ngày ${d}/${m}`);
  if (many.type === "CHOICES") {
    const first = many.choices[0];
    const next = p.waitForResponse(isAsk);
    await p
      .getByTestId("v2-chat-choice")
      .filter({ hasText: codeOf(first) })
      .last()
      .click();
    const picked = unwrap(await (await next).json());
    flow.check(
      "B",
      "B3 Nhiều dòng khớp: chọn một dòng thì trả lời đúng dòng đó",
      many.choices.length <= 10 && picked.line?.id === first.id,
      `${many.total} dòng`,
    );
  } else
    flow.check(
      "B",
      "B3 Nhiều dòng khớp: chọn một dòng thì trả lời đúng dòng đó",
      false,
      "ngày thử không có nhiều dòng",
    );
  const none = await ask(p, "Khoản 123.456.789.123 ngày 01/01");
  await p.getByText("Không thấy dòng tiền nào khớp").waitFor();
  flow.check(
    "B",
    "B4 Không khớp thì báo không thấy",
    none.type === "NOT_FOUND",
  );
  await ask(p, row.voucherCode);
  await answerCard(p).getByRole("button", { name: "Mở chi tiết" }).click();
  await p.waitForFunction(
    (id) => new URLSearchParams(location.search).get("open") === id,
    row.id,
  );
  await detailOf(p, row).waitFor();
  flow.check("B", "B5 Mở chi tiết ra đúng dòng tiền", true);
}

/** Nút chat không che nút sang trang của bảng. */
async function checkLauncher(p) {
  await openList(p);
  const nextPage = p
    .getByRole("button", { name: /Trang sau|Trang tiếp/ })
    .locator("visible=true")
    .first();
  const [a, b] = [
    await launcher(p).boundingBox(),
    await nextPage.boundingBox(),
  ];
  const apart =
    a.x + a.width <= b.x ||
    b.x + b.width <= a.x ||
    a.y + a.height <= b.y ||
    b.y + b.height <= a.y;
  flow.check("B", "B0 Nút chat không che nút sang trang", apart);
}

async function checkMobile(p, row) {
  await p.goto(`${WEB}/cashflow-management?tab=bank`);
  await launcher(p).click();
  await ask(p, row.voucherCode);
  const button = answerCard(p).getByRole("button", { name: "Mở chi tiết" });
  await button.waitFor();
  const fits = await p.evaluate(
    () => document.documentElement.scrollWidth <= innerWidth,
  );
  const tall = (await button.boundingBox()).height >= 44;
  await button.click();
  await question(p).waitFor({ state: "hidden" });
  await detailOf(p, row).waitFor();
  flow.check(
    "B",
    "B6 Điện thoại: không tràn ngang, chat đóng lại rồi mới mở chi tiết",
    fits && tall,
  );
}

// ---------- Số mẫu cho ảnh hướng dẫn ----------
const SAMPLE = [
  ["FT-MAU-0123", "2026-12-15", "Công ty Mẫu A", 12_500_000, "45", 10_000_000],
  ["FT-MAU-0119", "2026-12-14", "Công ty Mẫu B", 1_500_000, null, 0],
  ["FT-MAU-0111", "2026-12-12", "Khách Mẫu C", 500_000, "39", 500_000],
  ["FT-MAU-0102", "2026-12-10", "Khách Mẫu D", 500_000, null, 0],
].map(([code, date, partner, amount, invoice, netted], i) => ({
  id: `mau-${i}`,
  code,
  date,
  partner,
  amount,
  invoice,
  netted,
}));

const sampleRow = (template, s) => ({
  ...Object.fromEntries(Object.keys(template).map((k) => [k, null])),
  id: s.id,
  voucherCode: s.code,
  referenceNumber: s.code,
  voucherType: "RECEIPT",
  status: "PAID",
  sourceType: "BANK",
  source: "IMPORT",
  transDate: s.date,
  transactedAt: `${s.date}T03:00:00.000Z`,
  createdAt: `${s.date}T03:00:00.000Z`,
  amount: s.amount,
  signedAmount: s.amount,
  creditAmount: s.amount,
  debitAmount: 0,
  description: `${s.partner} chuyen tien`,
  partnerName: s.partner,
  partnerMasterName: s.partner,
  correspondentName: s.partner,
  accountName: "Tài khoản mẫu",
  branchIds: [],
  unnettedAmount: s.amount - s.netted,
  netoffStatus: !s.netted ? "NONE" : s.netted === s.amount ? "FULL" : "PARTIAL",
  invoices: s.invoice
    ? [
        {
          voucherId: s.id,
          invoiceId: `hd-${s.invoice}`,
          kind: "NET_OFF",
          invoiceNo: s.invoice,
          serialNo: "C26T",
        },
      ]
    : [],
});
const sampleChoice = (s) => ({
  id: s.id,
  voucherCode: s.code,
  referenceNumber: s.code,
  sourceType: "BANK",
  direction: "IN",
  transDate: s.date,
  amount: s.amount,
  partnerName: s.partner,
});
const sampleAnswer = (text) => {
  const words = text.split(/\s+/);
  const hit = SAMPLE.filter(
    (s) => words.includes(s.code) || words.includes(vn(s.amount)),
  );
  if (hit.length !== 1)
    return {
      type: "CHOICES",
      total: hit.length,
      choices: hit.map(sampleChoice),
    };
  const [s] = hit;
  return {
    type: "LINE",
    line: {
      ...sampleChoice(s),
      accountName: "Tài khoản mẫu",
      description: `${s.partner} chuyen tien`,
      verdict: !s.invoice
        ? "NOT_LINKED"
        : s.netted === s.amount
          ? "NETTED_FULL"
          : "NETTED_PARTIAL",
      nettedAmount: s.netted,
      unnettedAmount: s.amount - s.netted,
      invoices: s.invoice
        ? [
            {
              invoiceId: "hd",
              invoiceNo: s.invoice,
              serialNo: "C26T",
              nettedAmount: s.netted,
            },
          ]
        : [],
      garageVouchers: [],
    },
  };
};

async function useSamples(p, template) {
  const json = (route, data) => route.fulfill({ json: data });
  await p.route(
    (url) => url.pathname === BASE,
    (route) => {
      const text =
        new URL(route.request().url()).searchParams.get("search") ?? "";
      const digits = text.replace(/\D/g, "");
      const hit = SAMPLE.filter(
        (s) =>
          !text ||
          (text.startsWith('"')
            ? String(s.amount) === digits
            : text.startsWith("C26T")
              ? s.invoice === text.slice(5)
              : String(s.amount).includes(digits)),
      );
      const total = hit.reduce((sum, s) => sum + s.amount, 0);
      return json(route, {
        items: hit.map((s) => sampleRow(template, s)),
        pagination: { page: 1, pageSize: 20, total: hit.length, totalPages: 1 },
        summaries: {
          amount: total,
          signedAmount: total,
          creditAmount: total,
          debitAmount: 0,
        },
      });
    },
  );
  await p.route(
    (url) => url.pathname === `${BASE}/ask`,
    (route) =>
      json(route, sampleAnswer(route.request().postDataJSON().question)),
  );
}

async function shootGuide(p, template) {
  await useSamples(p, template);
  await openList(p);
  const table = p.locator("table").first();
  for (const [node, text, label] of [
    ["amount", "12.500.000", "Gõ 12.500.000"],
    ["invoice", "C26T-45", "Gõ C26T-45"],
    ["exact", '"500000"', 'Gõ "500000"'],
  ]) {
    await search(p, text);
    await flow.shot(p, "A", node, [[searchBox(p), label]], {
      show: [table.getByText(/^\+.* đ$/).first()],
    });
  }
  await searchBox(p).fill("");
  await table.getByText("FT-MAU-0119").first().waitFor();
  await flow.shot(p, "B", "ask", [[launcher(p), "Bấm nút Hỏi về dòng tiền"]]);
  await launcher(p).click();
  await question(p).fill("500.000");
  await flow.shot(p, "B", "ask", [[question(p), "Gõ 500.000 rồi bấm Enter"]]);
  await ask(p, "500.000");
  const choice = p.getByTestId("v2-chat-choice").first();
  await flow.shot(p, "B", "choose", [[choice, "Bấm dòng cần xem"]], {
    show: [p.getByTestId("v2-chat-choice").last()],
  });
  await ask(p, "Khoản 12.500.000 ngày 15/12 đã gắn hóa đơn chưa?");
  await answerCard(p).waitFor();
  await flow.shot(
    p,
    "B",
    "answer",
    [
      [
        answerCard(p).getByRole("button", { name: "Mở chi tiết" }),
        "Bấm Mở chi tiết",
      ],
    ],
    { show: [answerCard(p)] },
  );
}

const working = await findWorkingMonth(call);
const { browser, page } = await openBrowser({ email: ADMIN });
await working.apply(page);
const pages = [page];
try {
  const row = await pickRow();
  if (!row) throw new Error("Không có dòng ngân hàng phù hợp để thử");
  const mobile = await newSharpPage(browser, page, { width: 390, height: 844 });
  await working.apply(mobile);
  const guide = await newSharpPage(browser, page);
  pages.push(mobile, guide);
  // Lần lượt: nhiều trình duyệt cùng tải nguội web dev thì vượt thời gian chờ
  await checkLauncher(page);
  await checkSearch(page, row);
  await checkChat(page, row);
  await checkMobile(mobile, row);
  await shootGuide(guide, row);
} catch (error) {
  console.error(error?.stack);
  flow.check("B", "Chạy hết kịch bản", false, error?.message);
  await flow.shotError(...pages);
} finally {
  await browser.close();
}
process.exit(await flow.finish());
