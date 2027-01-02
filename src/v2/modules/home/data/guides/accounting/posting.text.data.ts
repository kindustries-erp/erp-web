import type { GuideFlowText, GuideLocale } from "../guide.type";

export const POSTING_TEXT: Record<GuideLocale, GuideFlowText> = {
  vi: {
    title: "Hạch toán và báo cáo",
    lead: "Ví dụ: hạch toán hóa đơn 125 bán cho Công ty ABC 11.000.000đ gồm VAT.",
    lanes: {
      system: "Phần mềm tự làm",
      accountant: "Kế toán",
      approver: "Người có quyền duyệt",
    },
    phases: {
      create: "Tạo",
      build: "Dựng bút toán",
      check: "Kiểm tra",
      decide: "Quyết định",
      approve: "Duyệt",
      report: "Báo cáo",
    },
    nodes: {
      create: {
        title: "Tạo bút toán",
        brief: "Chọn nguồn và khoảng ngày",
        actions: [
          "Bấm “{create}”",
          "Chọn “{source}”",
          "Chọn “{range}”",
          "Bấm “{run}” ở cuối khung",
        ],
        result: "Bút toán nằm ở tab Chờ duyệt",
        cases: [
          "Trích trước: chưa có bút toán tự nhập, tạm thời theo dõi ở sổ ngoài.",
        ],
      },
      build: {
        title: "Dựng bút toán",
        brief: "Theo quy tắc hạch toán",
        result: "Nợ 131 11.000.000đ, Có 511 10.000.000đ, Có 3331 1.000.000đ",
      },
      check: {
        title: "Kiểm tra bút toán",
        brief: "Nợ bằng Có, đúng tài khoản",
        actions: [
          "Mở tab “{tab}”",
          "Rê chuột vào bút toán, bấm “{view}”",
          "Xem “{diagram}”: đúng tài khoản và hai bên bằng nhau",
        ],
        result: "Biết bút toán đúng hay sai",
        example: {
          head: ["Tài khoản", "Nợ", "Có"],
          rows: [
            ["131 Phải thu khách hàng", "11.000.000đ", ""],
            ["511 Doanh thu", "", "10.000.000đ"],
            ["3331 Thuế GTGT phải nộp", "", "1.000.000đ"],
          ],
        },
        cases: [
          "Bút toán báo “Cần kiểm tra”: thường do thiếu quy tắc hạch toán hoặc mã hàng chưa khai tài khoản.",
          "Bút toán báo “Lệch nguồn”: chứng từ gốc đã đổi sau khi tạo. Tạo lại để lấy số mới.",
        ],
      },
      fix: {
        title: "Sửa rồi tạo lại",
        brief: "Sửa chứng từ gốc",
        actions: [
          "Bấm “{remove}” để bỏ bút toán sai",
          "Sửa hóa đơn hoặc dòng tiền gốc",
          "Bấm “{create}” để dựng lại",
        ],
        result: "Bút toán mới quay lại tab Chờ duyệt",
        cases: [
          "Nút “Từ chối”: lần tạo sau phần mềm bỏ qua chứng từ đó, trừ khi chứng từ gốc đã được sửa. Muốn dựng lại ngay thì dùng “Xóa”.",
        ],
      },
      approve: {
        title: "Duyệt bút toán",
        brief: "Kế toán trưởng hoặc người được giao",
        actions: ["Bấm “{approve}”", "Bấm “{approve}” lần nữa để xác nhận"],
        result: "Bút toán chuyển sang tab Đã ghi sổ",
        cases: [
          "Đã ghi sổ mới thấy sai: bấm “Hủy bút toán”, sửa chứng từ gốc rồi tạo lại.",
        ],
      },
      posted: {
        title: "Ghi sổ",
        brief: "Cấp số, đưa vào báo cáo",
        result: "Bút toán có số chứng từ và được tính vào báo cáo",
      },
      report: {
        title: "Xem báo cáo",
        brief: "B01, B02, B03",
        actions: [
          "Mở “{trialBalance}”, kiểm tra tổng Nợ bằng tổng Có",
          "Mở “{b02}”. Hai tab “{b01}” và “{b03}” nằm cạnh đó",
        ],
        result: "Báo cáo B02 có doanh thu 10.000.000đ",
        cases: [
          "Khóa kỳ và kết chuyển: phần mềm chưa có. Chốt số xong thì thống nhất trong phòng không sửa chứng từ của kỳ đó.",
          "Số dư đầu kỳ: chưa có màn hình nhập, gửi bảng số dư cho quản trị hệ thống.",
        ],
      },
    },
    decisions: { correct: "Bút toán đúng chưa?" },
    branches: { yes: "Đúng", no: "Sai" },
  },
  en: {
    title: "Posting and reports",
    lead: "Example: post invoice 125 to ABC for 11,000,000đ including VAT.",
    lanes: {
      system: "Done by the system",
      accountant: "Accountant",
      approver: "Anyone with approval rights",
    },
    phases: {
      create: "Create",
      build: "Build entry",
      check: "Check",
      decide: "Decide",
      approve: "Approve",
      report: "Report",
    },
    nodes: {
      create: {
        title: "Create entries",
        brief: "Pick source and dates",
        actions: [
          "Click “{create}”",
          "Choose “{source}”",
          "Choose “{range}”",
          "Click “{run}” at the bottom of the box",
        ],
        result: "The entry is in the pending tab",
        cases: [
          "Accruals: manual entries are not supported yet, so track them outside the system.",
        ],
      },
      build: {
        title: "Build the entry",
        brief: "Uses the posting rules",
        result:
          "Debit 131 11,000,000đ, credit 511 10,000,000đ, credit 3331 1,000,000đ",
      },
      check: {
        title: "Check the entry",
        brief: "Balanced, right accounts",
        actions: [
          "Open the “{tab}” tab",
          "Hover the entry and click “{view}”",
          "Read “{diagram}”: right accounts, both sides equal",
        ],
        result: "You know whether the entry is right",
        example: {
          head: ["Account", "Debit", "Credit"],
          rows: [
            ["131 Receivables", "11,000,000đ", ""],
            ["511 Revenue", "", "10,000,000đ"],
            ["3331 Output VAT", "", "1,000,000đ"],
          ],
        },
        cases: [
          "“Needs review”: usually a missing posting rule or an item without an account.",
          "“Source changed”: the document changed after the entry was built. Create it again to pick up the new figures.",
        ],
      },
      fix: {
        title: "Fix and create again",
        brief: "Correct the source",
        actions: [
          "Click “{remove}” to drop the wrong entry",
          "Correct the source invoice or payment",
          "Click “{create}” to build it again",
        ],
        result: "The new entry is back in the pending tab",
        cases: [
          "Rejecting: the document is skipped next time unless it has been changed. Delete the entry instead if you want to rebuild it right away.",
        ],
      },
      approve: {
        title: "Approve the entry",
        brief: "Chief accountant or delegate",
        actions: ["Click “{approve}”", "Click “{approve}” again to confirm"],
        result: "The entry moves to the posted tab",
        cases: [
          "Found a mistake after posting: cancel the entry, correct the source document and create it again.",
        ],
      },
      posted: {
        title: "Post to the ledger",
        brief: "Numbered and reported",
        result: "The entry gets a number and counts in the reports",
      },
      report: {
        title: "Read the reports",
        brief: "B01, B02, B03",
        actions: [
          "Open “{trialBalance}” and check that debits equal credits",
          "Open “{b02}”. “{b01}” and “{b03}” are right next to it",
        ],
        result: "B02 shows revenue of 10,000,000đ",
        cases: [
          "Closing a period is not supported yet. Once figures are final, agree not to edit that period.",
          "Opening balances have no screen yet. Send the balances to your system administrator.",
        ],
      },
    },
    decisions: { correct: "Is it right?" },
    branches: { yes: "Yes", no: "No" },
  },
};
