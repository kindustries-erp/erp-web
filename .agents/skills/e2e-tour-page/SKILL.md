---
name: e2e-tour-page
description: Khung trang ảnh E2E kiểu cũ (tour-page.mjs, tour-check.mjs), chỉ để bảo trì các kịch bản đã dùng nó như garage-warehouses và garage-receipt-invoice. Kịch bản mới, hoặc khi người dùng xin "file html e2e", dùng skill e2e-flow-page.
---

# Trang xem lại E2E có hình (`e2e-tour-page`)

> **Chỉ bảo trì script cũ.** Từ 2026-12-26 mọi E2E mới trả về trang lưu đồ theo skill `e2e-flow-page`. Khi task chạm tới luồng của một tour cũ thì chuyển sang khung đó.

Đầu ra: `erp-web/e2e/.artifacts/<tên>/index.html`, một file duy nhất, mở được khi không có mạng, gửi cho người khác xem được. Trang gồm mục lục, các luồng, từng bước (tiêu đề, một hai câu diễn giải, số liệu sau bước đó, ảnh bấm để phóng to) và danh sách kiểm tra.

Cách chạy E2E, biến môi trường, bảo mật: skill `erp-e2e-playwright`. Vẽ lưu đồ swimlane: skill `process-flowchart`. Skill này chỉ lo phần trang có hình.

## 1. Quy trình

1. **Tìm kịch bản có sẵn.** `ls e2e/*.e2e.mjs` và tìm tên luồng trong skill `erp-e2e-playwright`. Đã có thì thêm bước chụp vào kịch bản đó, không viết kịch bản thứ hai cho cùng luồng.
2. **Lên dàn bài trước khi viết code.** Chọn một món hàng hoặc một phiếu đi xuyên suốt, số nhỏ dễ nhẩm (10 cái, giá 50.000). Chia 3 đến 7 luồng theo việc người dùng làm; mỗi luồng 1 đến 5 ảnh. Phải có đủ: luồng chính, trường hợp bị chặn, kết quả cuối (tồn, công nợ hoặc bút toán).
3. **Viết kịch bản** từ `examples/tour.example.e2e.mjs`, thêm `"e2e:<tên>"` vào `package.json`.
4. **Chạy** trên DB dev hoặc demo. Trong lúc chạy không sửa file web, vì Vite nạp lại trang giữa chừng.
5. **Soát bằng script:** `bun run e2e:tour-check <tên>`. Script bắt ảnh hỏng, kiểm tra không đạt, mô tả trống hoặc còn chữ của code, tràn ngang trên điện thoại, và xuất các tờ xem nhanh (6 ảnh một tờ).
6. **Soát bằng mắt: mở và nhìn từng tờ** theo mục 4. Script PASS chưa đủ để gửi.
7. Có lỗi thì sửa, chạy lại từ bước 4. Lỗi giao diện thật thì sửa trong app và thêm test, không né bằng cách chụp chỗ khác.
8. **Báo người dùng:** link `http://<host: ERP_LINK_HOST hoặc IP Tailscale>:<cổng web>/e2e/.artifacts/<tên>/index.html`, các luồng có trong trang, số kiểm tra đạt, dữ liệu thử đã dọn chưa, chỗ nào chưa có trong trang.
9. Ghi kịch bản mới vào skill `erp-e2e-playwright`.

## 2. Dùng khung

```js
import { createTour } from "./tour-page.mjs";

const tour = createTour({
  root: SHOTS, name: "garage-warehouses",
  title: "Garage: nhiều kho và điều chuyển",
  lead: "Một câu: đi theo món gì, qua những việc gì.",
  flows: { A: { title: "Khai báo kho", intro: "Một hai câu quy tắc của luồng." } },
  checker: makeChecker(),
  readFacts: async () => ({ label: "Tồn sau bước này", items: [["Kho chính", 6]] }),
});
const { check } = tour;                       // thay cho checker.check, để trang có danh sách kiểm tra
await tour.shot(page, "A", "them-kho", "Thêm kho xưởng", "Bấm Thêm kho…", { facts: true });
// catch:   await tour.shotError(page)
// finally: đóng trình duyệt, dọn dữ liệu thử
process.exit(tour.finish());                  // gọi cuối cùng, sau khi dọn
```

- `facts`: `true` để gọi `readFacts`, hoặc truyền thẳng `{ label, items }`. Chỉ gắn ở bước làm đổi số. Số đọc qua API, không gõ tay.
- `keepToast: true`: giữ thông báo nổi khi nó là nội dung cần cho xem (ví dụ báo lỗi chặn xóa). Mặc định thông báo và gợi ý rê chuột bị ẩn lúc chụp.
- `focus: <locator>`: phần mà mô tả nhắc tới. Khung cuộn phần đó vào giữa ngay trước khi chụp và báo FAIL nếu nó không nằm trọn trong ảnh. Dùng cho mọi bước có nội dung có thể nằm dưới màn hình.
- Khung cỡ chụp: `page.setViewportSize({ width: 1600, height: 900 })`.
- Đạt hết thì trang mới thay trang cũ. Có kiểm tra hỏng thì kết quả nằm ở `<tên>.loi/`, trang cũ còn nguyên. Không gửi trang trong `.loi`.
- Khung chỉ xóa ảnh và `index.html` do nó sinh ra; `spec.json` của lưu đồ đặt cùng thư mục được giữ.
- Cần đổi giao diện trang thì sửa trong `e2e/tour-page.mjs`, không chép HTML vào kịch bản.

## 3. Viết chữ trên trang

Theo skill `humanize-writing`, người đọc là người dùng phần mềm, không phải lập trình viên.

- Tiêu đề bước là việc vừa làm hoặc kết quả: "Bên gửi bấm Gửi hàng", "Hàng vào kho bên nhận".
- Mô tả tối đa ba câu: bấm ở đâu, chuyện gì xảy ra, nhìn vào đâu trong ảnh. Tên nút, tên tab ghi đúng như trên màn hình.
- Không dùng tên bảng, tên cột, mã trạng thái (`POSTED`), mã task.
- Số nào nhìn dễ hiểu lầm thì giải thích ngay ở bước đó, kèm phép tính: "tổng nhập là 13 (10 + 3)".
- Chỉ viết điều ảnh hoặc kiểm tra chứng minh được. Bước dựng bằng API thay vì bấm trên giao diện thì nói rõ nếu người xem có thể hiểu nhầm.

## 4. Soát bằng mắt

- Ảnh có đúng nội dung mô tả nhắc tới không? Không thấy thì thêm `focus`.
- Trang đã tải xong chưa: không còn "Đang tải trang", bảng đã có dòng.
- Có gì che không: thông báo, gợi ý, menu còn mở.
- Bảng có lẫn dữ liệu thử khác không: gõ mã thử vào ô tìm kiếm trước khi chụp.
- Số trong ảnh có khớp mô tả và số liệu ghi kèm không? Cộng nhẩm lại.
- Ngày, tiền, căn lề có đồng nhất giữa các màn hình không? Đây là lúc dễ thấy lỗi giao diện thật nhất.

## 5. Quy tắc an toàn

- Chỉ chạy trên dev hoặc demo, tài khoản `ai-test-*`, dữ liệu do kịch bản tự tạo và tự dọn. Không chụp dữ liệu khách hàng thật.
- Trang là tài liệu nội bộ: để ở máy, không đẩy lên dịch vụ ngoài khi người dùng chưa yêu cầu.
- `e2e/.artifacts/` không vào git. Commit kịch bản, không commit trang.

## 6. Lỗi đã gặp

| Hiện tượng | Nguyên nhân và cách xử lý |
|---|---|
| Thông báo vẫn hiện dù đã `visibility: hidden` | Thẻ có hiệu ứng chuyển, phải dùng `display: none` (khung đã làm) |
| Ảnh chụp lúc trang còn tải | Tên trang có trên thanh tab trước khi trang tải xong; chờ `table thead` hoặc nội dung cụ thể |
| Bấm nhầm phần tử trong bảng ở tab khác | Tab ẩn vẫn giữ bảng; lọc `table tbody tr:visible` |
| Không thấy bút toán của chứng từ | Mỗi sổ một bút toán, và mỗi chi nhánh một tài khoản con; đọc mọi bút toán bằng `journalKit` |
| Khối phiếu xuất không có trên phiếu dịch vụ | Khối nằm ở tab Tài chính |
| Tour chạy lâu bị cắt giữa chừng | Chạy nền, không đặt `timeout`; dừng giữa chừng có thể để sót dữ liệu thử |

Mẫu đầy đủ đang chạy: `e2e/garage-warehouses.e2e.mjs`. Hai tour cũ `garage-invoice-tour` và `garage-full-flow-tour` còn dùng HTML riêng, ảnh rời; khi sửa tới thì chuyển sang khung này.
