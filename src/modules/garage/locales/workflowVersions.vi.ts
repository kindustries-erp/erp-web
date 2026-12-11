/**
 * Chữ (vi) của phiên bản sơ đồ Garage Hub và bản 01/12/2026 (hoa hồng KGara theo đơn).
 * Gộp vào nhánh `workflow` của locale garage bằng `mergeLocaleTree`.
 */
export const GARAGE_WORKFLOW_VERSIONS_VI = {
  versions: {
    v20261201: {
      label: "Bản 01/12/2026",
      summary:
        "Thêm hoa hồng KGara theo đơn: nội dung chi 6.1, 6.2, 6.3 và danh sách kiểm",
    },
    v20261019: {
      label: "Bản 19/10/2026",
      summary: "Sơ đồ ban đầu: xưởng, thu chi, công nợ, OPEX, P&L",
    },
  },
  endUser: {
    nodes: {
      hc: {
        title: "Hoa hồng KGara theo đơn (6.1 / 6.2 / 6.3)",
        badge1: "Bắt buộc gắn phiếu dịch vụ",
        badge2: "6.1, 6.2: trừ đúng dòng hoa hồng",
        badge3: "6.3 HH chung: tạm chưa trừ công nợ",
        badge4: "Chi vượt số còn lại: cảnh báo",
      },
    },
    edges: {
      ee17: "Đã chi: trừ dòng hoa hồng",
    },
  },
  guide: {
    endUser: {
      commission: {
        title: "Hoa hồng KGara theo đơn",
        p1: "Mỗi phiếu dịch vụ hoàn thành có thể có ba khoản hoa hồng lấy từ KGara. Hệ thống hiện đủ ba khoản ở danh sách, báo giá, chi tiết phiếu và file Excel.",
        broker: {
          term: "HH môi giới",
          text: "Lấy từ tiền hoa hồng môi giới trên KGara. Đã nằm trong chi phí phiếu. Thành một dòng phải trả riêng trong công nợ.",
          example:
            "Phiếu GR-PDV2610-0001 có HH môi giới 21.875.000đ: công nợ có một dòng môi giới 21.875.000đ, phần nhà cung cấp giảm đúng số đó.",
        },
        assessor: {
          term: "HH giám định viên",
          text: "Lấy từ tiền hoa hồng bảo hiểm trên KGara. Đã nằm trong chi phí phiếu. Thành một dòng phải trả riêng trong công nợ.",
          example:
            "Phiếu có HH giám định viên 500.000đ: công nợ có thêm dòng giám định viên 500.000đ; tổng phải trả của phiếu không đổi.",
        },
        general: {
          term: "HH chung",
          text: 'Là "Chi phí hoa hồng" trên bản in KGara. Hệ thống cộng vào chi phí và trừ khỏi lãi của phiếu; tạm thời chưa đưa vào công nợ phải trả. Phần phải thu của khách và bảo hiểm giữ đúng số KGara, HH chung hiện là "chưa phân bên".',
          example:
            "Phiếu GR-PDV2610-0004 có HH chung 9.302.000đ: chi phí thành 59.302.000đ, lãi còn 22.998.000đ; phải trả nhà cung cấp vẫn 50.000.000đ.",
        },
        b1: "Chi hoa hồng theo đơn dùng nội dung chi 6.1. HH môi giới, 6.2. HH giám định viên, 6.3. HH chung. Phiếu chi phải gắn phiếu dịch vụ; phiếu dịch vụ không có khoản đó thì không lưu được.",
        b2: "Phiếu chi 6.1, 6.2 ở trạng thái Đã chi trừ đúng dòng hoa hồng của loại đó. Chi quá số còn lại thì hệ thống cảnh báo, công nợ chỉ trừ tới hết số hoa hồng. Phiếu 6.3 được ghi nhận nhưng chưa trừ công nợ.",
        b3: "Chi hoa hồng theo đơn mà chọn nội dung khác thì dòng hoa hồng không giảm, phần tiền đó tính cho nhà cung cấp.",
        b4: "Phải trả nhà cung cấp của phiếu bằng chi phí phải trả trừ HH giám định viên và HH môi giới. Tiền chi thường vượt phần nhà cung cấp không được tính là đã trả hoa hồng. Màn Công nợ phải trả (gom theo biển số) có cả các dòng hoa hồng.",
        b5: 'Lãi gộp và báo cáo P&L của mọi tháng đã trừ HH chung; P&L có dòng "Trong đó: HH chung (KGara)".',
        b1ex: "Trả 21.875.000đ hoa hồng môi giới cho phiếu GR-PDV2610-0001: lập phiếu chi nội dung 6.1, chọn đúng phiếu dịch vụ đó.",
        b2ex: "HH môi giới còn 2.000.000đ mà lập phiếu 6.1 2.500.000đ: hệ thống cảnh báo; dòng môi giới về 0, phần 500.000đ không trừ thêm vào đâu.",
        b3ex: "Trả hoa hồng môi giới nhưng chọn nội dung chi thường: dòng môi giới vẫn còn nợ, nhà cung cấp hiện là đã nhận dư.",
        b4ex: "Chi phí phải trả 136.170.000đ, HH môi giới 21.875.000đ: phải trả nhà cung cấp 114.295.000đ.",
        b5ex: "Tháng có 20 phiếu với tổng HH chung 30.053.490đ: lãi gộp tháng đó giảm đúng 30.053.490đ.",
      },
      commissionReview: {
        title: "Dữ liệu cũ và danh sách kiểm hoa hồng",
        b1: "Phiếu hoàn thành trước 01/07/2026 coi như đã xong: không phát sinh nợ hoa hồng.",
        b2: "Từ 01/07/2026, phiếu đã trả hết công nợ được hệ thống tự tách phần hoa hồng ra khỏi tiền đã trả; tổng đã trả không đổi.",
        b3: 'Các khoản còn lại nằm trong file Excel danh sách kiểm (sheet "Danh sách kiểm"). Mỗi dòng là một loại hoa hồng của một phiếu; cột Lý do cho biết vì sao hệ thống không tự xác định được.',
        b4: "Cột Kết quả chọn một trong ba: CHƯA TRẢ; ĐÃ TRẢ TRONG TIỀN ĐÃ CHI (tách ra, tổng đã trả không đổi); ĐÃ TRẢ NGOÀI (cộng thêm vào đã trả, không tạo phiếu chi, không đổi quỹ và P&L). Để trống là chưa trả.",
        b5: 'Ngày trả ghi dạng dd/mm/yyyy. Không sửa, xóa, thêm cột hay đổi tên sheet. Dòng "NCC trả dư" chỉ để xem. Sheet "Tự tách (chỉ xem)" liệt kê khoản hệ thống đã tự tách. Gửi lại file khi xong, có thể gửi nhiều đợt; dòng sai sẽ được trả lại để sửa. Cần sửa kết quả đã nạp thì báo để hủy cả đợt rồi nạp lại. Tới khi nạp file, các khoản trong danh sách hiện là còn phải trả.',
        b1ex: "Phiếu hoàn thành 15/06/2026 có HH môi giới: không có dòng nợ hoa hồng, không vào danh sách kiểm.",
        b2ex: "Phiếu đã chi đủ 30.000.000đ, trong đó có HH môi giới 3.000.000đ: tách thành nhà cung cấp 27.000.000đ và môi giới 3.000.000đ, cả hai đã trả.",
        b3ex: 'Lý do "Phiếu mới chi một phần chi phí phải trả": cần kế toán xác nhận hoa hồng đã trả hay chưa.',
        b4ex: "HH chung 9.302.000đ đã trả bằng tiền mặt ngoài hệ thống: chọn ĐÃ TRẢ NGOÀI, ghi ngày trả.",
        b5ex: "Ghi ngày trả 05/10/2026; ghi 5/10 hoặc ngày không có thật thì dòng bị trả lại.",
      },
      rules: {
        b2v20261201:
          "Hoa hồng bán hàng, hoa hồng xưởng và HHBH không cấn trừ vào công nợ phiếu dịch vụ. Riêng hoa hồng KGara theo đơn chi bằng nội dung 6.1, 6.2 thì trừ đúng dòng hoa hồng của phiếu.",
        b8v20261201:
          "Chi hoa hồng theo đơn phải chọn đúng nội dung 6.1, 6.2 hoặc 6.3 và gắn phiếu dịch vụ.",
        b2v20261201ex:
          "Phiếu chi 6.1 2.000.000đ cho phiếu có HH môi giới 2.000.000đ: dòng môi giới về 0. Phiếu chi 5. HH Bán hàng không trừ dòng nào.",
        b8v20261201ex:
          "Phiếu chi hoa hồng không gắn phiếu dịch vụ: hệ thống không cho lưu.",
      },
    },
    dev: {
      commission: {
        title: "Hoa hồng KGara theo đơn",
        b1: "V1 tính lúc đọc: erp-api/src/kgara-api-core/utils/kgara-commission.util.ts và bản SQL kgara-commission.sql.ts (kiểm khớp bằng kgara-commission.parity). Không ghi đè cột kgara_*.",
        b2: "V2 có quy tắc riêng ở cases-garage/rules/case-commission.rules.ts; cột kgara_commission_amount lưu HH chung trong chi phí.",
        b3: "Sổ nợ có dòng COMMISSION_BROKER, COMMISSION_ASSESSOR; dòng SUPPLIER = chi phí phải trả trừ hai khoản này. Phân bổ hoa hồng do LegacyAllocationSyncService.syncCase tính lại mỗi lần.",
        b4: "Khoản đã trả của dữ liệu cũ lưu ở bảng commission_settlements_garage (WITHIN_PAID, OUTSIDE; nguồn AUTO_SPLIT, ACCOUNTANT_LIST; hoàn tác theo batch_id).",
        b5: "Chạy dữ liệu: debts-flow-garage/scripts/fix-garage-commission.sh <file env> <bước>, theo thứ tự reclassify → cases → split → import → ledger → verify.",
        b1ex: "Thêm màn mới đọc chi phí ghi nhận: phải dùng caseCostSql hoặc adjustRecordedCost, nếu không spec kgara-commission.scan báo lỗi.",
        b2ex: "Phiếu V2 sửa đè chi phí: giữ số sửa đè, không cộng HH chung, chỉ một dòng nhà cung cấp.",
        b3ex: "Lưu phiếu chi 6.1 gắn phiếu dịch vụ: GarageDebtsFlowService gọi syncCase trong cùng transaction, dòng môi giới giảm ngay.",
        b4ex: "Hủy đợt nạp file kế toán: fix-garage-commission.sh <env> revert --batch=import-…, rồi chạy lại ledger.",
        b5ex: "Chạy ledger trước split: vụ tự tách hiện còn nợ môi giới; phải giữ đúng thứ tự.",
      },
    },
  },
  toolbar: {
    versionLabel: "Phiên bản:",
  },
  version: {
    current: "hiện hành",
    oldNotice: "Đang xem bản cũ. Quy tắc trong bản này có thể đã thay đổi:",
    backToCurrent: "Về bản hiện hành",
  },
};
