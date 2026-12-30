// E2E chat "Hỏi về phiếu dịch vụ" ở /cases-garage, KINDU-6874. CHỈ ĐỌC.
// Phần 1 kiểm trên dữ liệu thật của DB dev/demo, không chụp ảnh: hỏi theo số phiếu, biển số, số tiền, tên khách,
// chọn phiếu, mở phiếu, phần công nợ, số trên tab, mobile 390x844.
// Phần 2 chụp ảnh hướng dẫn: danh sách và câu trả lời thay bằng số mẫu (page.route) để ảnh không lộ dữ liệu khách.
// Trang: e2e/.artifacts/cases-question-guide/index.html. Biến môi trường: E2E_PASSWORD (bắt buộc).
// Chạy: bun run e2e:cases-question
import {
  apiCall,
  apiLogin,
  makeChecker,
  openBrowser,
  requireEnv,
  SHOTS,
  WEB,
} from "./file-attachments-helpers.mjs";
import { FLOWS } from "./cases-question.flows.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";

const flow = createFlowPage({
  root: SHOTS,
  name: "cases-question-guide",
  title: "Hoạt động garage: hỏi về phiếu dịch vụ",
  web: WEB,
  flows: FLOWS,
  checker: makeChecker(),
  dataNote:
    "Kịch bản chỉ đọc, kiểm trên dữ liệu của môi trường thử. Ảnh dùng số liệu mẫu.",
});
if (flow.rebuild) process.exit(await flow.finish());
requireEnv();

const BASE = "/api/v2/cases-garage";
const DEBT_ASK = "/api/v2/debt-diagnosis-garage/ask";
const ADMIN = "ai-test-admin@example.com";
const unwrap = (json) => json?.data ?? json;
const call = apiCall(await apiLogin(ADMIN));
const get = async (path) => unwrap((await call("GET", path)).body);

const pathOf = (r) => new URL(r.url()).pathname;
const isAsk = (r) => pathOf(r) === `${BASE}/ask`;
const isDebt = (r) => pathOf(r) === DEBT_ASK;
const launcher = (p) => p.getByRole("button", { name: "Hỏi về phiếu dịch vụ" });
const question = (p) => p.getByPlaceholder("Biển số, số phiếu, số tiền…");
const card = (p) => p.getByTestId("garage-case-question-card").last();
const choices = (p) => p.getByTestId("v2-chat-choice");
const openPage = async (p, tab = "cases") => {
  const loaded = p.waitForResponse((r) => pathOf(r) === BASE);
  await p.goto(`${WEB}/cases-garage?tab=${tab}`);
  await loaded;
  await launcher(p).waitFor();
};
const ask = async (p, text) => {
  const done = p.waitForResponse(isAsk);
  await question(p).fill(text);
  await question(p).press("Enter");
  const answer = unwrap(await (await done).json());
  // Ô soạn mở khóa lại khi câu trả lời đã hiện; bấm sớm hơn là bấm nhầm thẻ của câu trước.
  await p.waitForFunction(
    (hint) =>
      [...document.querySelectorAll("textarea, input")].some(
        (e) => e.placeholder === hint && !e.disabled && !e.value,
      ),
    "Biển số, số phiếu, số tiền…",
  );
  return answer;
};
/** Id các phiếu trong câu trả lời, để so hai cách hỏi. */
const idsOf = (a) =>
  a.type === "CASE"
    ? [a.case.caseId]
    : (a.choices ?? []).map((c) => c.caseId).sort();

async function pickCases() {
  const items = [];
  for (const page of [1, 2, 3]) {
    const res = await get(
      `${BASE}?page=${page}&pageSize=100&caseSource=REGULAR`,
    );
    items.push(...res.items);
  }
  const plain = items.filter((c) => c.licensePlate && c.totalAmountWithTax > 0);
  return {
    template: items[0],
    open: plain.find((c) => c.outstandingAmount === null && c.customerName),
    owing: plain.find((c) => c.outstandingAmount > 0),
  };
}

async function checkFind(p, { open }) {
  await openPage(p);
  await launcher(p).click();
  const byCode = await ask(p, open.caseCode);
  await card(p).waitFor();
  flow.check(
    "A",
    "A1 Hỏi theo số phiếu chưa kết thúc: ra đúng phiếu, số tiền bằng số trên bảng",
    byCode.type === "CASE" &&
      byCode.case.caseId === open.id &&
      byCode.case.totalAmount === open.totalAmountWithTax,
    byCode.case?.statusName,
  );
  const loose = await ask(p, open.caseCode.toLowerCase().replaceAll("-", " "));
  flow.check(
    "A",
    "A2 Số phiếu gõ chữ thường, không gạch vẫn ra phiếu đó",
    idsOf(loose).includes(open.id),
  );
  const byPlate = await ask(p, `xe ${open.licensePlate}`);
  flow.check(
    "A",
    "A3 Hỏi theo biển số",
    byPlate.type === "CASE"
      ? byPlate.case.caseId === open.id
      : byPlate.total > 1,
    byPlate.total,
  );
  const total = Math.round(open.totalAmountWithTax);
  const dots = total.toLocaleString("vi-VN");
  const same = [];
  for (const text of [
    dots,
    String(total),
    dots.replaceAll(".", " "),
    dots.replaceAll(".", ","),
    `${total}đ`,
  ])
    same.push(JSON.stringify(idsOf(await ask(p, text))));
  flow.check(
    "A",
    "A4 Năm cách viết số tiền ra cùng kết quả",
    new Set(same).size === 1 && same[0].includes(open.id),
  );
  const many = await ask(p, "2.500.000");
  if (many.type === "CHOICES") {
    const first = many.choices[0];
    const next = p.waitForResponse(isAsk);
    await choices(p).filter({ hasText: first.caseCode }).last().click();
    const picked = unwrap(await (await next).json());
    flow.check(
      "A",
      "A5 Số tiền trùng nhiều phiếu: ghi khoản khớp, chọn ra đúng phiếu",
      many.choices.length <= 10 &&
        many.choices.every((c) => c.matchedBy.length > 0) &&
        picked.case?.caseId === first.caseId,
      `${many.total} phiếu`,
    );
  } else
    flow.check("A", "A5 Số tiền trùng nhiều phiếu", false, "thiếu dữ liệu thử");
  const byName = await ask(p, `khách ${open.customerName}`);
  flow.check(
    "A",
    "A6 Hỏi theo tên khách",
    byName.type === "CASE" || byName.total > 0,
    byName.total,
  );
  const none = await ask(p, "2612-9999");
  await p
    .getByText(/Không tìm thấy phiếu dịch vụ nào/)
    .last()
    .waitFor();
  flow.check("A", "A7 Không có thì báo không thấy", none.type === "NOT_FOUND");
  await ask(p, open.caseCode);
  await card(p).getByRole("button", { name: "Mở phiếu" }).click();
  await p.getByText(`Sổ báo giá: ${open.caseCode}`).first().waitFor();
  flow.check("A", "A8 Bấm Mở phiếu ra đúng phiếu", true);
}

async function checkTabs(p) {
  const stats = p.waitForResponse((r) => pathOf(r) === `${BASE}/stats`);
  const board = p.waitForResponse(
    (r) => pathOf(r) === `${BASE}/workshop/board`,
  );
  await p.goto(`${WEB}/cases-garage?tab=workshop`);
  const counts = unwrap(await (await stats).json()).groups.tabCounts;
  const data = unwrap(await (await board).json());
  const doing =
    data.items.filter((c) => !["COMPLETED", "CANCELLED"].includes(c.status))
      .length + (data.receptions?.length ?? 0);
  flow.check(
    "A",
    "A9 Số trên tab Tiến độ xưởng bằng số xe chưa xong trên bảng",
    counts.workshop === doing,
    `${counts.workshop} và ${doing}`,
  );
  const list = p.waitForResponse((r) => pathOf(r) === BASE);
  await p.goto(`${WEB}/cases-garage?tab=cases`);
  const { pagination } = unwrap(await (await list).json());
  flow.check(
    "A",
    "A10 Số trên tab Phiếu dịch vụ bằng tổng của bảng tháng này",
    counts.cases === pagination.total,
    `${counts.cases} và ${pagination.total}`,
  );
}

async function checkDebt(p, { owing }) {
  await openPage(p);
  await launcher(p).click();
  const debt = p.waitForResponse(isDebt);
  const answer = await ask(p, owing.caseCode);
  const diagnosis = unwrap(await (await debt).json());
  await p.getByTestId(`debt-diagnosis-case-${owing.caseCode}`).waitFor();
  flow.check(
    "B",
    "B1 Phiếu còn nợ: có bảng kiểm công nợ của đúng phiếu đó",
    answer.case?.outstandingAmount === owing.outstandingAmount &&
      diagnosis.cases?.length === 1 &&
      diagnosis.cases[0].caseId === owing.id,
    owing.caseCode,
  );
}

async function checkMobile(p, { open }) {
  await openPage(p);
  await launcher(p).click();
  await ask(p, open.caseCode);
  const button = card(p).getByRole("button", { name: "Mở phiếu" });
  await button.waitFor();
  const fits = await p.evaluate(
    () => document.documentElement.scrollWidth <= innerWidth,
  );
  const tall = (await button.boundingBox()).height >= 44;
  await button.click();
  await question(p).waitFor({ state: "hidden" });
  flow.check(
    "A",
    "A11 Điện thoại: không tràn ngang, chat đóng lại khi mở phiếu",
    fits && tall,
  );
}

// ---------- Số mẫu cho ảnh hướng dẫn ----------
const AMOUNT = 12_500_000;
const SAMPLE = [
  ["GR-PDV2612-0065", "QUOTED", "Báo giá", "51K12345", "Khách Mẫu A", "TOTAL"],
  [
    "GR-PDV2612-0041",
    "COMPLETED",
    "Kết thúc",
    "50H67890",
    "Khách Mẫu B",
    "CUSTOMER",
  ],
  [
    "GR-PDV2611-0020",
    "COMPLETED",
    "Kết thúc",
    "51H22233",
    "Khách Mẫu C",
    "RECEIPT",
  ],
].map(([caseCode, status, statusName, licensePlate, customerName, by], i) => ({
  caseId: `00000000-0000-4000-8000-00000000000${i}`,
  caseCode,
  status,
  statusName,
  licensePlate,
  customerName,
  day: `2026-12-${18 - i}`,
  matchedBy: [by],
  voucherCodes: by === "RECEIPT" ? ["PT-MAU-0102"] : [],
}));
const sampleCase = (s) => {
  const done = s.status === "COMPLETED";
  return {
    ...s,
    vehicleName: "KIA K3",
    insurerName: null,
    receivedAt: "2026-12-16",
    completedAt: done ? s.day : null,
    totalAmount: AMOUNT,
    customerAmount: AMOUNT,
    insurerAmount: null,
    paidAmount: done ? 8_000_000 : 2_000_000,
    outstandingAmount: done ? 4_500_000 : null,
  };
};
const sampleDebt = (s) => ({
  type: "DIAGNOSIS",
  licensePlate: s.licensePlate,
  customerName: s.customerName,
  outstanding: 4_500_000,
  omittedCases: 0,
  coverage: { bankTo: "2026-12-29", cashTo: "2026-12-29" },
  cases: [
    {
      caseId: s.caseId,
      caseCode: s.caseCode,
      licensePlate: s.licensePlate,
      customerName: s.customerName,
      insurerName: null,
      completedDate: s.day,
      total: AMOUNT,
      outstanding: 4_500_000,
      invoice: {
        status: "OK",
        expected: AMOUNT,
        actual: AMOUNT,
        difference: 0,
        items: [{ id: "hd", source: "V2", invoiceNo: "45", total: AMOUNT }],
      },
      ledgerDifference: 0,
      parties: [
        {
          party: "CUSTOMER",
          expected: AMOUNT,
          paid: 8_000_000,
          outstanding: 4_500_000,
          verdict: "MONEY_FOUND_EXACT",
          foundAmount: 4_500_000,
          difference: 0,
          receipts: [],
          candidates: [
            {
              id: "sao-ke-mau",
              code: "FT-MAU-0123",
              sourceType: "BANK",
              bankAccountId: null,
              date: "2026-12-20",
              amount: 4_500_000,
              available: 4_500_000,
              senderName: "KHACH MAU B",
              description: "50H67890 thanh toan",
              signals: ["PLATE", "AMOUNT"],
              strength: "STRONG",
              usedByCaseCodes: [],
              receiptCodes: [],
              confirmation: null,
            },
          ],
        },
      ],
    },
  ],
});

async function useSamples(p, template) {
  const on = (path, answer) =>
    p.route(
      (url) => url.pathname === path,
      (route) => route.fulfill({ json: answer(route.request()) }),
    );
  await on(BASE, () => ({
    items: SAMPLE.map((s) => ({
      ...Object.fromEntries(
        Object.entries(template).map(([k, v]) => [
          k,
          Array.isArray(v) ? [] : null,
        ]),
      ),
      id: s.caseId,
      caseCode: s.caseCode,
      status: s.status,
      statusName: s.statusName,
      licensePlate: s.licensePlate,
      customerName: s.customerName,
      receivedAt: "2026-12-16T03:00:00.000Z",
      issuedAt: "2026-12-16T03:00:00.000Z",
      totalAmountWithTax: AMOUNT,
      paidAmount: sampleCase(s).paidAmount,
      outstandingAmount: sampleCase(s).outstandingAmount,
    })),
    pagination: { page: 1, pageSize: 50, total: 3, totalPages: 1 },
    summaries: {},
  }));
  await on(`${BASE}/stats`, () => ({
    total: 3,
    groups: { tabCounts: { receptions: 0, cases: 3, workshop: 1 } },
    metrics: {},
  }));
  await on(`${BASE}/ask`, (req) => {
    const { question: q, caseId } = req.postDataJSON();
    const hit = SAMPLE.filter((s) =>
      caseId ? s.caseId === caseId : q === s.caseCode || /^[\d.]+$/.test(q),
    );
    return hit.length === 1
      ? { type: "CASE", case: sampleCase(hit[0]) }
      : { type: "CHOICES", total: hit.length, choices: hit };
  });
  await on(DEBT_ASK, (req) =>
    sampleDebt(SAMPLE.find((s) => s.caseId === req.postDataJSON().caseId)),
  );
}

async function shootGuide(p, { template }) {
  await useSamples(p, template);
  await openPage(p);
  await p.getByText("Khách Mẫu A").first().waitFor();
  await flow.shot(p, "A", "ask", [[launcher(p), "Bấm nút Hỏi về phiếu"]]);
  await launcher(p).click();
  await question(p).fill("12.500.000");
  await flow.shot(p, "A", "ask", [
    [question(p), "Gõ 12.500.000 rồi bấm Enter"],
  ]);
  await ask(p, "12.500.000");
  await choices(p).last().waitFor();
  await flow.shot(
    p,
    "A",
    "choose",
    [[choices(p).first(), "Bấm phiếu cần xem"]],
    {
      show: [choices(p).last()],
    },
  );
  await choices(p).first().click();
  await card(p).waitFor();
  await flow.shot(
    p,
    "A",
    "card",
    [[card(p).getByRole("button", { name: "Mở phiếu" }), "Bấm Mở phiếu"]],
    { show: [card(p)] },
  );
  await question(p).fill("GR-PDV2612-0041");
  await flow.shot(p, "B", "ask", [
    [question(p), "Gõ GR-PDV2612-0041 rồi bấm Enter"],
  ]);
  await ask(p, "GR-PDV2612-0041");
  const panel = p.getByTestId("debt-diagnosis-case-GR-PDV2612-0041");
  const create = panel.getByRole("button", { name: "Tạo phiếu thu" });
  await create.scrollIntoViewIfNeeded();
  await flow.shot(p, "B", "receipt", [[create, "Bấm Tạo phiếu thu"]], {
    show: [panel],
  });
}

const { browser, page } = await openBrowser({ email: ADMIN });
const pages = [page];
try {
  const picked = await pickCases();
  if (!picked.open || !picked.owing)
    throw new Error("Không có phiếu phù hợp để thử");
  const mobile = await newSharpPage(browser, page, { width: 390, height: 844 });
  const guide = await newSharpPage(browser, page);
  pages.push(mobile, guide);
  await checkFind(page, picked);
  await checkTabs(page);
  await checkDebt(page, picked);
  await checkMobile(mobile, picked);
  await shootGuide(guide, picked);
} catch (error) {
  console.error(error?.stack);
  flow.check("A", "Chạy hết kịch bản", false, error?.message);
  await flow.shotError(...pages);
} finally {
  await browser.close();
}
process.exit(await flow.finish());
