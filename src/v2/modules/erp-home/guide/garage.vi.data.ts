import type { ErpHomeGuideMap } from "./erpHomeGuide.type";

export const garageGuideVi = {
  "garage-customer-profiles": {
    purpose:
      "Hồ sơ khách của xưởng: thông tin liên hệ, xe, các lần vào xưởng và công nợ.",
    steps: [
      "Tìm theo tên, số điện thoại hoặc biển số trước khi tạo mới.",
      "Bấm “Thêm khách hàng”, nhập tên, số điện thoại và loại khách (cá nhân, công ty, bảo hiểm, nhà cung cấp…).",
      "Mở hồ sơ để thêm xe và xem lịch sử phiếu, công nợ.",
    ],
    notes: ["CCCD phải đủ 12 số. Mã số thuế không được trùng với hồ sơ khác."],
  },
  "garage-cases": {
    purpose:
      "Theo dõi phiếu dịch vụ sửa chữa: báo giá, đang sửa, hoàn tất, doanh thu, chi phí và lợi nhuận từng phiếu.",
    steps: [
      "Phiếu lấy từ KGara, tự đồng bộ nhiều lần trong ngày. Cần ngay thì bấm đồng bộ và chọn khoảng ngày.",
      "Mở phiếu, kiểm tra thông tin chung và gán phân loại phiếu của ERP.",
      "Liên kết hóa đơn bán ra và mua vào với phiếu.",
      "Ghi phiếu thu, phiếu chi gắn với phiếu dịch vụ.",
      "Xem phần hiệu quả kinh doanh để biết lợi nhuận của phiếu.",
      "Mở “Bảng kê phụ tùng & công” để xem chi tiết hàng hóa và tiền công của nhiều phiếu.",
    ],
    notes: [
      "Báo cáo tính theo ngày hoàn thành; phiếu hủy không được tính.",
      "Phiếu kết thúc thì hệ thống tạo khoản dự thu, hạn thu sau 7 ngày.",
      "Có thể loại một phiếu khỏi báo cáo hoặc khỏi công nợ ở phần quy tắc loại trừ trong phiếu.",
    ],
    adminNotes: [
      "Bản v2 tạo được phiếu dịch vụ ngay trên ERP và có thêm phần tiếp nhận xe.",
    ],
  },
  "garage-cashflow": {
    purpose: "Ghi tiền thu, tiền chi của xưởng và các khoản dự thu, dự chi.",
    steps: [
      "Bấm “Tạo phiếu mới”, chọn phiếu thu hoặc phiếu chi.",
      "Nhập ngày giao dịch, số tiền, phương thức và nội dung thanh toán.",
      "Gắn phiếu dịch vụ và đối tác để công nợ được trừ đúng chỗ.",
      "Hệ thống báo phiếu có thể bị trùng thì kiểm tra lại; đúng là khoản mới thì chọn “Vẫn nhập tiếp”.",
      "Phiếu chi đi qua các bước chờ duyệt, đã duyệt rồi đã chi.",
    ],
    notes: [
      "Dự thu là tiền sẽ thu, chưa phải tiền thật nên chưa trừ công nợ.",
      "Phiếu đã chi thì không đổi được trạng thái thanh toán.",
      "Hoa hồng bán hàng và vật tư tiêu hao tự ghi vào Chi phí vận hành, không trừ công nợ.",
      "Có thể tải ảnh QR hoặc in phiếu kèm mã QR để khách chuyển khoản.",
    ],
    adminNotes: [
      "Bản v2 gộp thành một trang tài chính: tổng quan, phiếu thu chi, phải thu và phải trả.",
    ],
  },
  "garage-debts": {
    purpose:
      "Xem ai còn nợ xưởng và xưởng còn nợ ai: khách hàng, bảo hiểm, nhà cung cấp, hoa hồng.",
    steps: [
      "Chọn phần phải thu hoặc phải trả.",
      "Xem tuổi nợ: 0–30, 31–60, 61–90 và trên 90 ngày.",
      "Mở từng đối tượng để xem các phiếu còn nợ.",
      "Thu hoặc trả nợ bằng cách lập phiếu ở Thu chi garage.",
    ],
    notes: ["Số nợ tự tính từ phiếu dịch vụ và phiếu thu chi, không nhập tay."],
  },
  "garage-customer-care": {
    purpose:
      "Tự gửi tin Zalo cho khách sau khi sửa xe và theo dõi đánh giá của khách. Chỉ admin dùng được.",
    steps: [
      "Ở tab “Cài đặt”, nhập mã template ZBS, số ngày gửi sau khi hoàn tất và khung giờ gửi.",
      "Bấm “Gửi thử” tới một số của mình để kiểm tra nội dung.",
      "Bật chiến dịch rồi bấm “Lưu cài đặt”.",
      "Xem “Nhật ký tin” để biết tin nào gửi được, tin nào lỗi.",
      "Xem “Đánh giá” và cập nhật xử lý với khách chưa hài lòng.",
      "Khách không muốn nhận tin thì thêm số vào danh sách “Không nhận tin”.",
    ],
    notes: [
      "Kiểm tra đang ở chế độ thử nghiệm hay chế độ thật trước khi bật chiến dịch.",
    ],
  },
  "garage-items": {
    purpose:
      "Danh mục phụ tùng, vật tư và dịch vụ của xưởng, dùng khi mua hàng và nhập xuất kho Garage.",
    steps: [
      "Tìm mã hoặc tên để tránh tạo trùng.",
      "Bấm “Thêm mã hàng”, nhập mã, tên, đơn vị tính, loại, nhóm và đơn giá.",
      "Chọn đúng loại: phụ tùng VinFast, phụ tùng khác, vật tư tiêu hao hoặc dịch vụ.",
    ],
    notes: [
      "Mã chưa có trong danh mục sẽ được tạo tự động khi lưu chứng từ. Nên rà lại loại và nhóm của các mã này.",
    ],
  },
  "garage-procurement": {
    purpose: "Mua hàng cho xưởng theo ba bước: đề nghị mua, đơn mua, nhập kho.",
    steps: [
      "Bấm “Tạo đề nghị”, thêm dòng hàng và đính kèm ít nhất một tệp (ví dụ báo giá).",
      "Bấm “Lưu nháp” nếu còn sửa, hoặc “Tạo mới” để lưu và gửi duyệt luôn.",
      "Người duyệt bấm “Duyệt” hoặc “Từ chối”.",
      "Đề nghị đã duyệt thì tạo đơn mua, chọn nhà cung cấp rồi phát hành đơn.",
      "Hàng về thì nhập kho từ đơn mua.",
    ],
    notes: [
      "Chỉ người tạo mới thu hồi được đề nghị đang chờ duyệt.",
      "Số lượng nhập không được vượt số đã đặt; một phiếu nhập chỉ gồm đơn của cùng một nhà cung cấp.",
    ],
  },
  "garage-stock-vouchers": {
    purpose: "Phiếu nhập, xuất và điều chỉnh kho phụ tùng của xưởng.",
    steps: [
      "Tạo phiếu theo đúng việc: nhập mua hàng, nhập khác, xuất kho hoặc điều chỉnh.",
      "Thêm mã hàng, số lượng và đơn giá.",
      "Kiểm tra rồi ghi sổ. Từ lúc này tồn kho mới thay đổi.",
      "Ghi nhầm thì hủy phiếu và lập lại.",
    ],
    notes: [
      "Trạng thái gồm “Nháp”, “Đã ghi sổ” và “Đã hủy”.",
      "Chỉ hoàn nhập được khi hàng của phiếu đó chưa xuất hoặc chưa điều chỉnh.",
    ],
  },
  "garage-stock-balances": {
    purpose: "Xem tồn kho phụ tùng của xưởng và giá vốn bình quân.",
    steps: [
      "Lọc “Còn hàng”, “Hết hàng” hoặc “Tồn âm”.",
      "Xem số lượng tồn và giá vốn bình quân của từng mã.",
      "Mở thẻ kho để xem từng lần nhập, xuất.",
      "Bấm “Xuất Excel” khi cần kiểm kê.",
    ],
    notes: [
      "Kho Garage tách riêng với kho ở phân hệ Kho.",
      "Tồn âm thường do xuất trước khi nhập; kiểm tra lại phiếu nhập còn thiếu.",
    ],
  },
  "garage-opex": {
    purpose: "Ghi chi phí vận hành của xưởng và lấy báo cáo lợi nhuận.",
    steps: [
      "Bấm “Thêm chi phí”, chọn kỳ báo cáo, nhóm chi phí, loại chi phí và nhập số tiền.",
      "Khoản cố định như thuê mặt bằng thì đặt lặp hàng tháng, hoặc dùng “Nhân đôi”.",
      "Kiểm tra các dòng tự ghi từ phiếu chi và hoa hồng.",
      "Tải bảng kê chi phí hoặc báo cáo lợi nhuận bằng Excel.",
    ],
    notes: [
      "Dòng lấy từ phiếu chi và hoa hồng tự tính thì chỉ xem; muốn sửa thì sửa ở phiếu gốc.",
    ],
  },
  "vinfast-parts-stock": {
    purpose:
      "Theo dõi nhập, xuất, tồn phụ tùng VinFast dựa trên hóa đơn mua vào và bán ra.",
    steps: [
      "Chọn tab “Phụ tùng ôtô” hoặc “Phụ tùng xe máy”.",
      "Đồng bộ để lấy dữ liệu mới từ hóa đơn vào và ra.",
      "Xem tổng nhập, tổng xuất và tồn cuối của từng mã.",
      "Mở chi tiết mã để xem sổ nhập trước xuất trước (FIFO).",
      "Bấm “Xuất Excel” khi cần đối chiếu.",
    ],
    notes: [
      "Số liệu tính theo hóa đơn, nên thiếu hóa đơn thì tồn sẽ lệch với kho thật.",
    ],
  },
} satisfies ErpHomeGuideMap;
