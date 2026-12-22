import { registerV2ModuleLocale } from "@/v2/shared/locales";
export const garageCaseSyncLocale = {
  vi: {
    button: "Đồng bộ",
    title: "Đồng bộ sổ báo giá",
    description:
      "Đồng bộ phiếu dịch vụ và doanh thu chi phí từ hệ thống Garage về ERP, cho mọi chi nhánh.",
    stoppedNotice:
      "KGara đã ngừng hoạt động. Chỉ đồng bộ khi KGara được bật lại. Phần đã sửa trên ERP (tiền, dòng, thông tin phiếu) được giữ nguyên, chỉ phần chưa sửa nhận giá trị mới từ KGara.",
    chunkNotice:
      "Khoảng ngày được chia theo từng tháng và đồng bộ lần lượt, tháng gần nhất trước. Tháng nào lỗi chỉ tháng đó cần chạy lại, các tháng khác vẫn hoàn tất.",
    oj: {
      button: "Đồng bộ phiếu OJ từ KGara",
      title: "Đồng bộ phiếu OJ từ KGara",
      description:
        "Đồng bộ phiếu dịch vụ OJ (tài khoản KGara OJ) về ERP. Tài khoản KGara chính vẫn đang khóa.",
      notice:
        "Chỉ tài khoản KGara OJ được bật lại. Phần đã sửa trên ERP (tiền, dòng, thông tin phiếu) được giữ nguyên, chỉ phần chưa sửa nhận giá trị mới từ KGara.",
    },
    conditions: "Điều kiện đồng bộ",
    period: "Kỳ đồng bộ",
    start: "Bắt đầu đồng bộ",
    syncing: "Đang xử lý...",
    invalidRange: "Chọn đủ từ ngày, đến ngày; từ ngày không sau đến ngày.",
    progress: {
      title: "Tiến độ",
      empty: "Chưa có tiến trình",
      running: "Đang đồng bộ",
      done: "Đã hoàn tất",
      error: "Đồng bộ có lỗi",
      currentItem: "Đang xử lý",
      branches: "{{done}}/{{total}} chi nhánh",
      months: "{{done}}/{{total}} tháng",
      failedMonth: "Tháng lỗi {{branch}} · {{from}} → {{to}}: {{error}}",
      failedBranch: "{{branch}}: {{error}}",
    },
    toast: {
      done: "Đồng bộ hoàn tất",
      failed: "Đồng bộ có lỗi",
      startFailed: "Không bắt đầu được đồng bộ",
      statusFailed: "Không đọc được trạng thái đồng bộ",
    },
  },
  en: {
    button: "Sync",
    title: "Sync quotation book",
    description:
      "Sync service cases with their revenue and cost from the garage system into ERP, for all branches.",
    stoppedNotice:
      "KGara has been shut down. Only sync if KGara is turned back on. Anything edited in ERP (amounts, lines, case details) is kept; only unedited fields take the new KGara values.",
    chunkNotice:
      "The date range is split by month and synced one month at a time, latest first. Only a failed month needs to be run again; the others stay complete.",
    oj: {
      button: "Sync OJ orders from KGara",
      title: "Sync OJ orders from KGara",
      description:
        "Sync OJ service orders (KGara OJ account) into ERP. The main KGara account stays locked.",
      notice:
        "Only the KGara OJ account is turned back on. Anything edited in ERP (amounts, lines, case details) is kept; only unedited fields take the new KGara values.",
    },
    conditions: "Sync conditions",
    period: "Sync period",
    start: "Start sync",
    syncing: "Working...",
    invalidRange:
      "Pick both dates; the start date must not be after the end date.",
    progress: {
      title: "Progress",
      empty: "No sync run yet",
      running: "Syncing",
      done: "Completed",
      error: "Sync has errors",
      currentItem: "Processing",
      branches: "{{done}}/{{total}} branches",
      months: "{{done}}/{{total}} months",
      failedMonth: "Failed month {{branch}} · {{from}} → {{to}}: {{error}}",
      failedBranch: "{{branch}}: {{error}}",
    },
    toast: {
      done: "Sync completed",
      failed: "Sync has errors",
      startFailed: "Could not start the sync",
      statusFailed: "Could not read the sync status",
    },
  },
};

registerV2ModuleLocale("garageCaseSync", garageCaseSyncLocale);
