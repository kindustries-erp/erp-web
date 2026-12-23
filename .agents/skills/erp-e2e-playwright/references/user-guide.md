# Tài liệu hướng dẫn có hình từ E2E

Dùng khi plan có mục "Hướng dẫn sử dụng", hoặc người dùng xin hướng dẫn, giải thích, chụp màn hình. Ảnh lấy từ chính lần chạy E2E đã PASS nên tài liệu luôn khớp với phần mềm.

Mẫu hoàn chỉnh: `e2e/cashflow-b03-guide.e2e.mjs` (dùng helper `e2e/guide-md.mjs`, mẫu nên theo cho script mới), `e2e/garage-branch-flow.e2e.mjs` (một luồng) và `e2e/garage-stock-scenarios.e2e.mjs` (nhiều kịch bản).

## 1. Nơi lưu và cách xem

- Thư mục `e2e/.artifacts/<chủ-đề>-guide/`, gồm ảnh, `summary.json` và `HUONG-DAN-<CHU-DE>.md`.
- **File md là sản phẩm bàn giao chính.** Người dùng mở trong VS Code bằng `Ctrl+Shift+V` (Markdown Preview) và thấy ảnh ngay, vì ảnh nằm cùng thư mục và được nhắc bằng đường dẫn tương đối. Khi bàn giao, đưa đường dẫn file md tính từ workspace.
- Chỉ dựng trang artifact (HTML) khi người dùng xin riêng.
- Thư mục này bị gitignore: tài liệu và ảnh chỉ có ở máy chạy. Báo rõ điều đó khi bàn giao. Muốn đưa lên wiki hay gửi ra ngoài thì hỏi người dùng trước.

## 1a. Khung script (helper `e2e/guide-md.mjs`)

- `shot(page, section, title, caption)` chụp ảnh tên `shotFileName(no, title)` (`NN-<tiêu-đề-không-dấu>.png`) và đẩy `{ no, section, title, caption, file }` vào `guide[]`. Bước có lựa chọn thì thêm `why` để md in dòng "Lý do: ...".
- Khai báo `DOC = { title, intro, notes }` ở đầu script. `intro` là khối "Giải thích trước khi bấm" (bảng: thông tin, lấy từ đâu, ai quyết định, đổi ở đâu; cách đọc mã), `notes` là mục "Lưu ý". Phần này viết tay, không sinh tự động.
- Cuối script: `writeGuideMd(DIR, MD_FILE, { ...DOC, meta, guide })` ghi `summary.json` và md.
- Đầu script, trước khi kiểm `E2E_PASSWORD`: `if (rebuildGuideMdOnly(DIR, MD_FILE, (guide) => ({ ...DOC, meta }))) process.exit(0);`. Chạy với `E2E_GUIDE_MD_ONLY=1` sẽ dựng lại md từ `summary.json` có sẵn: sửa lời giải thích hay lưu ý mà không mở trình duyệt, không ghi DB. Chú thích từng ảnh nằm trong `summary.json`, muốn đổi thì sửa `caption` trong script rồi chạy lại đầy đủ.

## 2. Chụp ảnh trong script

- Tên ảnh `<số thứ tự 2 chữ số>-<tên-bước>.png`; nhiều kịch bản thì `s<kịch bản>-<bước>-<tên>.png`. Số do biến đếm sinh ra, không gõ tay.
- Chụp sau khi đã kiểm bằng `check(...)`, để ảnh không ghi lại trạng thái sai.
- Trước khi chụp: cuộn vùng cần xem vào khung, chờ khoảng 700 ms, ẩn tooltip của ô đang focus:

  ```js
  await page.evaluate(() => {
    for (const tip of document.querySelectorAll("[role='tooltip']")) {
      const box = tip.closest("[data-radix-popper-content-wrapper]");
      if (box) box.style.visibility = "hidden";
    }
  });
  ```

- Mỗi thao tác người dùng phải tự làm có ít nhất một ảnh: màn hình trước khi bấm, hộp xác nhận, kết quả.
- Luồng có điều kiện chặn thì chụp thêm một trường hợp bị chặn, kèm thông báo.
- Xóa ảnh cũ trong thư mục trước khi chạy lại, vì thêm bước sẽ làm lệch số thứ tự.
- Không đóng drawer bằng Escape để đi tiếp: drawer cài đặt V1 hỏi "Đóng mà không lưu?", drawer V2 đóng hẳn. Danh sách thả xuống thì bấm lại nút mở để đóng.
- Chỉ dùng dữ liệu thử tiền tố `E2E`. Ảnh lộ dữ liệu khách thật thì che hoặc đổi bộ lọc rồi chụp lại.

## 3. Bố cục tài liệu

1. **Tiêu đề và ví dụ xuyên suốt**: ngày chụp, môi trường, một ví dụ có số cụ thể ("mua 10 cái giá 100.000, bán 3 cái giá 150.000") dùng từ đầu tới cuối.
2. **Giải thích trước khi bấm**: hệ thống lấy giá trị từ đâu, ai quyết định, đổi ở đâu. Trình bày bằng bảng. Mã hay ký hiệu khó hiểu thì tách từng phần ("`1563` + `01` + `0`").
3. **Các bước**, chia theo phần việc. Mỗi bước gồm:
   - mở màn hình nào, bấm nút nào, tên nút in đậm đúng chữ trên giao diện;
   - kết quả phải thấy, kèm con số của ví dụ;
   - lý do, khi bước đó có lựa chọn hoặc hệ quả ("chọn **Có** thì bút toán chờ hóa đơn mua");
   - ảnh của đúng bước đó, đặt ngay dưới lời.
4. **Khi gặp lỗi hoặc bị chặn**: thông báo, nguyên nhân, cách xử lý.
5. **Lưu ý**: quyền cần có, phạm vi ảnh hưởng, việc chưa làm được trên màn hình.

Viết cho người dùng cuối: câu ngắn, từ ngữ trên màn hình. Không đưa tên hàm, tên bảng, endpoint; biến cấu hình chỉ nêu khi người vận hành cần. Áp skill `humanize-writing`.

## 4. Kiểm trước khi bàn giao

1. E2E của lần chụp này PASS hết.
2. Mở ảnh ra xem: đúng bước, không bị che, không có trạng thái đang tải.
3. Số trong lời khớp với số trong ảnh.
4. Mọi ảnh được nhắc tới đều tồn tại, và không còn ảnh thừa. Chạy trong thư mục tài liệu:

   ```bash
   diff <(/usr/bin/grep -ohE '[0-9a-z-]+\.png' HUONG-DAN-*.md | sort -u) <(ls | /usr/bin/grep '\.png$' | sort)
   ```

5. Tính năng đổi thì tìm và sửa các câu đã cũ ("chưa có màn hình", "chưa hiện"), không chỉ thêm đoạn mới.

Khi báo xong, đưa link tới file hướng dẫn và nói ngắn gọn người dùng làm được gì mới.
