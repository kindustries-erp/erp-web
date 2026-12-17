import type {
  StaticGuideBlock,
  StaticGuideSection,
  WorkflowCanvasText,
  WorkflowGuidePatch,
} from "@/v2/core/workflow";

import { END_USER_GUIDE } from "../guide/guideContent.data";

const txt = (key: string, fallback: string): WorkflowCanvasText => ({
  key,
  fallback,
});

const bullets = (prefix: string, items: string[]): StaticGuideBlock => ({
  type: "bullets",
  items: items.map((fallback, index) =>
    txt(`${prefix}.b${index + 1}`, fallback),
  ),
});

const EU = "workflow.guide.endUser";

const COMMISSION_SECTION: StaticGuideSection = {
  kind: "static",
  id: "commission",
  title: txt(`${EU}.commission.title`, "Hoa hồng KGara theo đơn"),
  blocks: [
    {
      type: "paragraph",
      text: txt(
        `${EU}.commission.p1`,
        "Mỗi phiếu dịch vụ hoàn thành có thể có ba khoản hoa hồng lấy từ KGara. Hệ thống hiện đủ ba khoản ở danh sách, báo giá, chi tiết phiếu và file Excel.",
      ),
    },
    {
      type: "definitions",
      items: [
        {
          term: txt(`${EU}.commission.broker.term`, "HH môi giới"),
          text: txt(
            `${EU}.commission.broker.text`,
            "Lấy từ tiền hoa hồng môi giới trên KGara. Đã nằm trong chi phí phiếu. Thành một dòng phải trả riêng trong công nợ.",
          ),
        },
        {
          term: txt(`${EU}.commission.assessor.term`, "HH giám định viên"),
          text: txt(
            `${EU}.commission.assessor.text`,
            "Lấy từ tiền hoa hồng bảo hiểm trên KGara. Đã nằm trong chi phí phiếu. Thành một dòng phải trả riêng trong công nợ.",
          ),
        },
        {
          term: txt(`${EU}.commission.general.term`, "HH chung"),
          text: txt(
            `${EU}.commission.general.text`,
            'Là "Chi phí hoa hồng" trên bản in KGara. Hệ thống cộng vào chi phí và trừ khỏi lãi của phiếu; tạm thời chưa đưa vào công nợ phải trả. Phần phải thu của khách và bảo hiểm giữ đúng số KGara, HH chung hiện là "chưa phân bên".',
          ),
        },
      ],
    },
    bullets(`${EU}.commission`, [
      "Chi hoa hồng theo đơn dùng nội dung chi 6.1. HH môi giới, 6.2. HH giám định viên, 6.3. HH chung. Phiếu chi phải gắn phiếu dịch vụ; phiếu dịch vụ không có khoản đó thì không lưu được.",
      "Phiếu chi 6.1, 6.2 ở trạng thái Đã chi trừ đúng dòng hoa hồng của loại đó. Chi quá số còn lại thì hệ thống cảnh báo, công nợ chỉ trừ tới hết số hoa hồng. Phiếu 6.3 được ghi nhận nhưng chưa trừ công nợ.",
      "Chi hoa hồng theo đơn mà chọn nội dung khác thì dòng hoa hồng không giảm, phần tiền đó tính cho nhà cung cấp.",
      "Phải trả nhà cung cấp của phiếu bằng chi phí phải trả trừ HH giám định viên và HH môi giới. Tiền chi thường vượt phần nhà cung cấp không được tính là đã trả hoa hồng.",
      'Lãi gộp và báo cáo P&L của mọi tháng đã trừ HH chung; P&L có dòng "Trong đó: HH chung (KGara)".',
    ]),
  ],
};

const REVIEW_SECTION: StaticGuideSection = {
  kind: "static",
  id: "commissionReview",
  title: txt(
    `${EU}.commissionReview.title`,
    "Dữ liệu cũ và danh sách kiểm hoa hồng",
  ),
  blocks: [
    bullets(`${EU}.commissionReview`, [
      "Phiếu hoàn thành trước 01/07/2026 coi như đã xong: không phát sinh nợ hoa hồng.",
      "Từ 01/07/2026, phiếu đã trả hết công nợ được hệ thống tự tách phần hoa hồng ra khỏi tiền đã trả; tổng đã trả không đổi.",
      'Các khoản còn lại nằm trong file Excel danh sách kiểm (sheet "Danh sách kiểm"). Mỗi dòng là một loại hoa hồng của một phiếu; cột Lý do cho biết vì sao hệ thống không tự xác định được.',
      "Cột Kết quả chọn một trong ba: CHƯA TRẢ; ĐÃ TRẢ TRONG TIỀN ĐÃ CHI (tách ra, tổng đã trả không đổi); ĐÃ TRẢ NGOÀI (cộng thêm vào đã trả, không tạo phiếu chi, không đổi quỹ và P&L). Để trống là chưa trả.",
      'Ngày trả ghi dạng dd/mm/yyyy. Không sửa, xóa, thêm cột hay đổi tên sheet. Dòng "NCC trả dư" chỉ để xem. Gửi lại file khi xong; dòng sai sẽ được trả lại để sửa.',
    ]),
  ],
};

const baseRules = END_USER_GUIDE.sections.find(
  (section): section is StaticGuideSection =>
    section.kind === "static" && section.id === "rules",
);
if (!baseRules || baseRules.blocks[0]?.type !== "bullets") {
  throw new Error("Thiếu mục rules dạng gạch đầu dòng ở bản trước");
}
const baseRuleItems = baseRules.blocks[0].items;

/** Quy tắc cần nhớ: thay câu về hoa hồng (b2) và thêm một câu về nội dung chi 6.x. */
const RULES_SECTION: StaticGuideSection = {
  ...baseRules,
  blocks: [
    {
      type: "bullets",
      items: [
        baseRuleItems[0],
        txt(
          `${EU}.rules.b2v20261201`,
          "Hoa hồng bán hàng, hoa hồng xưởng và HHBH không cấn trừ vào công nợ phiếu dịch vụ. Riêng hoa hồng KGara theo đơn chi bằng nội dung 6.1, 6.2 thì trừ đúng dòng hoa hồng của phiếu.",
        ),
        ...baseRuleItems.slice(2),
        txt(
          `${EU}.rules.b8v20261201`,
          "Chi hoa hồng theo đơn phải chọn đúng nội dung 6.1, 6.2 hoặc 6.3 và gắn phiếu dịch vụ.",
        ),
      ],
    },
  ],
};

export const COMMISSION_END_USER_GUIDE_PATCH: WorkflowGuidePatch = {
  insertAfter: [
    { sectionId: "money", sections: [COMMISSION_SECTION, REVIEW_SECTION] },
  ],
  replaceSections: [RULES_SECTION],
};

const DEV = "workflow.guide.dev";

export const COMMISSION_DEV_GUIDE_PATCH: WorkflowGuidePatch = {
  insertAfter: [
    {
      sectionId: "mechanisms",
      sections: [
        {
          kind: "static",
          id: "commission",
          title: txt(`${DEV}.commission.title`, "Hoa hồng KGara theo đơn"),
          blocks: [
            bullets(`${DEV}.commission`, [
              "V1 tính lúc đọc: erp-api/src/kgara-api-core/utils/kgara-commission.util.ts và bản SQL kgara-commission.sql.ts (kiểm khớp bằng kgara-commission.parity). Không ghi đè cột kgara_*.",
              "V2 có quy tắc riêng ở cases-garage/rules/case-commission.rules.ts; cột kgara_commission_amount lưu HH chung trong chi phí.",
              "Sổ nợ có dòng COMMISSION_BROKER, COMMISSION_ASSESSOR; dòng SUPPLIER = chi phí phải trả trừ hai khoản này. Phân bổ hoa hồng do LegacyAllocationSyncService.syncCase tính lại mỗi lần.",
              "Khoản đã trả của dữ liệu cũ lưu ở bảng commission_settlements_garage (WITHIN_PAID, OUTSIDE; nguồn AUTO_SPLIT, ACCOUNTANT_LIST; hoàn tác theo batch_id).",
              "Chạy dữ liệu: debts-flow-garage/scripts/fix-garage-commission.sh <file env> <bước>, theo thứ tự reclassify → cases → split → import → ledger → verify.",
            ]),
          ],
        },
      ],
    },
  ],
};

/** Ví dụ cho từng mục mới (quy ước key xem guideDetails.data.ts). */
export const COMMISSION_GUIDE_DETAILS: Record<string, WorkflowCanvasText> =
  Object.fromEntries(
    (
      [
        [
          `${EU}.commission.broker.example`,
          "Phiếu GR-PDV2610-0001 có HH môi giới 21.875.000đ: công nợ có một dòng môi giới 21.875.000đ, phần nhà cung cấp giảm đúng số đó.",
        ],
        [
          `${EU}.commission.assessor.example`,
          "Phiếu có HH giám định viên 500.000đ: công nợ có thêm dòng giám định viên 500.000đ; tổng phải trả của phiếu không đổi.",
        ],
        [
          `${EU}.commission.general.example`,
          "Phiếu GR-PDV2610-0004 có HH chung 9.302.000đ: chi phí thành 59.302.000đ, lãi còn 22.998.000đ; phải trả nhà cung cấp vẫn 50.000.000đ.",
        ],
        [
          `${EU}.commission.b1ex`,
          "Trả 21.875.000đ hoa hồng môi giới cho phiếu GR-PDV2610-0001: lập phiếu chi nội dung 6.1, chọn đúng phiếu dịch vụ đó.",
        ],
        [
          `${EU}.commission.b2ex`,
          "HH môi giới còn 2.000.000đ mà lập phiếu 6.1 2.500.000đ: hệ thống cảnh báo; dòng môi giới về 0, phần 500.000đ không trừ thêm vào đâu.",
        ],
        [
          `${EU}.commission.b3ex`,
          "Trả hoa hồng môi giới nhưng chọn nội dung chi thường: dòng môi giới vẫn còn nợ, nhà cung cấp hiện là đã nhận dư.",
        ],
        [
          `${EU}.commission.b4ex`,
          "Chi phí phải trả 136.170.000đ, HH môi giới 21.875.000đ: phải trả nhà cung cấp 114.295.000đ.",
        ],
        [
          `${EU}.commission.b5ex`,
          "Tháng có 20 phiếu với tổng HH chung 30.053.490đ: lãi gộp tháng đó giảm đúng 30.053.490đ.",
        ],
        [
          `${EU}.commissionReview.b1ex`,
          "Phiếu hoàn thành 15/06/2026 có HH môi giới: không có dòng nợ hoa hồng, không vào danh sách kiểm.",
        ],
        [
          `${EU}.commissionReview.b2ex`,
          "Phiếu đã chi đủ 30.000.000đ, trong đó có HH môi giới 3.000.000đ: tách thành nhà cung cấp 27.000.000đ và môi giới 3.000.000đ, cả hai đã trả.",
        ],
        [
          `${EU}.commissionReview.b3ex`,
          'Lý do "Phiếu mới chi một phần chi phí phải trả": cần kế toán xác nhận hoa hồng đã trả hay chưa.',
        ],
        [
          `${EU}.commissionReview.b4ex`,
          "HH chung 9.302.000đ đã trả bằng tiền mặt ngoài hệ thống: chọn ĐÃ TRẢ NGOÀI, ghi ngày trả.",
        ],
        [
          `${EU}.commissionReview.b5ex`,
          "Ghi ngày trả 05/10/2026; ghi 5/10 hoặc ngày không có thật thì dòng bị trả lại.",
        ],
        [
          `${EU}.rules.b2v20261201ex`,
          "Phiếu chi 6.1 2.000.000đ cho phiếu có HH môi giới 2.000.000đ: dòng môi giới về 0. Phiếu chi 5. HH Bán hàng không trừ dòng nào.",
        ],
        [
          `${EU}.rules.b8v20261201ex`,
          "Phiếu chi hoa hồng không gắn phiếu dịch vụ: hệ thống không cho lưu.",
        ],
        [
          `${DEV}.commission.b1ex`,
          "Thêm màn mới đọc chi phí ghi nhận: phải dùng caseCostSql hoặc adjustRecordedCost, nếu không spec kgara-commission.scan báo lỗi.",
        ],
        [
          `${DEV}.commission.b2ex`,
          "Phiếu V2 sửa đè chi phí: giữ số sửa đè, không cộng HH chung, chỉ một dòng nhà cung cấp.",
        ],
        [
          `${DEV}.commission.b3ex`,
          "Lưu phiếu chi 6.1 gắn phiếu dịch vụ: GarageDebtsFlowService gọi syncCase trong cùng transaction, dòng môi giới giảm ngay.",
        ],
        [
          `${DEV}.commission.b4ex`,
          "Hủy đợt nạp file kế toán: fix-garage-commission.sh <env> revert --batch=import-…, rồi chạy lại ledger.",
        ],
        [
          `${DEV}.commission.b5ex`,
          "Chạy ledger trước split: vụ tự tách hiện còn nợ môi giới; phải giữ đúng thứ tự.",
        ],
      ] as const
    ).map(([key, fallback]) => [key, txt(key, fallback)]),
  );
