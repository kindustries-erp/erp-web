import type { HomeIntentContentMap } from "./homeIntent.type";

/** Câu "Tôi muốn…" của đơn vị Garage. Tên trang trong ngoặc “ ” khớp tên trên menu. */
export const garageIntentsVi = {
  "garage-receive-car": {
    question: "Tiếp nhận xe và mở phiếu dịch vụ",
    keywords: ["nhận xe", "phiếu dịch vụ", "lệnh sửa chữa", "xe vào xưởng"],
    steps: [
      "Mở “Hoạt động garage”.",
      "Tạo phiếu dịch vụ mới, chọn khách và xe, ghi tình trạng xe khi nhận.",
      "Thêm hạng mục công và phụ tùng cần làm rồi lưu. Phiếu này là gốc để xuất vật tư và thu tiền về sau.",
    ],
  },
  "garage-collect-payment": {
    question: "Thu tiền khách, chi tiền của xưởng",
    keywords: ["phiếu thu", "phiếu chi", "công nợ garage", "thu tiền xe"],
    steps: [
      "Mở “Thu chi & công nợ”.",
      "Tạo phiếu thu hoặc phiếu chi, chọn phiếu dịch vụ liên quan để cấn trừ công nợ.",
      "Lưu phiếu. Công nợ của khách và của nhà cung cấp cập nhật theo phiếu vừa ghi.",
    ],
  },
  "garage-check-stock": {
    question: "Xem tồn kho phụ tùng của xưởng",
    keywords: ["tồn kho", "hết hàng", "âm kho", "phụ tùng còn không"],
    steps: [
      "Mở “Tồn kho Garage”.",
      "Tìm theo mã hoặc tên phụ tùng; lọc nhanh hàng còn tồn, hết hàng hoặc âm kho.",
    ],
  },
  "garage-customer-care": {
    question: "Chăm sóc khách sau khi xe ra xưởng",
    keywords: ["zalo", "tin cảm ơn", "đánh giá", "chăm sóc khách"],
    steps: [
      "Mở “Chăm sóc khách Zalo”.",
      "Xem các tin đã gửi và đánh giá khách trả lời; đánh giá thấp thì liên hệ lại khách.",
    ],
  },
} satisfies HomeIntentContentMap;
