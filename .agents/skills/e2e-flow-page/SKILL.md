---
name: e2e-flow-page
description: Chuẩn bàn giao E2E giao diện ERP bằng một trang HTML dạng lưu đồ (sơ đồ, từng bước có ảnh đánh số khớp thao tác, kết quả, ví dụ, trường hợp bị chặn, kết quả kiểm tra của lần chạy) sinh thẳng từ kịch bản Playwright bằng khung flow-page.mjs, tự soát và in link Tailscale. Dùng cho mọi E2E có luồng người dùng thao tác, khi /erp-plan tới phase QC, hoặc khi người dùng xin "file html e2e", hướng dẫn có hình, demo quy trình vừa làm.
---

# Trang lưu đồ sinh từ E2E (`e2e-flow-page`)

Đầu ra: `e2e/.artifacts/<tên>/index.html`, một file, ảnh nhúng sẵn. Đây là **bản bàn giao chính** của E2E theo `/erp-plan`, thay cho file `HUONG-DAN-*.md`.

- Chạy E2E, biến môi trường, bảo mật: skill `erp-e2e-playwright`.
- Bố cục lưu đồ, spec, mẹo mũi tên: skill `../process-flowchart/SKILL.md` (mục 3 và 4).
- Quy tắc viết lời: `../erp-e2e-playwright/references/user-guide.md`.

Mẫu đang chạy: `e2e/role-templates-menu.e2e.mjs` và nội dung trang `e2e/role-templates-menu.flows.mjs`.

## 1. Quy trình

1. **Tìm kịch bản có sẵn** cho luồng đó. Có rồi thì thêm trang vào kịch bản đó, không viết cái thứ hai.
2. **Viết dàn trang trước** trong `e2e/<tên>.flows.mjs`: mỗi việc của người dùng một lưu đồ (tối đa 8 cột), một ví dụ có tên hoặc số cụ thể đi suốt trang, bảng ví dụ, danh sách trường hợp hay gặp và bị chặn.
3. **Viết kịch bản**, gọi `flow.shot` ngay **trước** khi bấm và `flow.check` cho từng điều cần kiểm.
4. **Chạy** trên dev hoặc demo. Không sửa file web trong lúc chạy.
5. **Nhìn từng ảnh** trong thư mục `e2e/.artifacts/<tên>.soat/` mà script in ra. Mở thêm **ảnh gốc** `<tên>/NN-*.png` để tìm email, tên khách, số tiền thật nằm ngoài vùng cắt: bấm vào ô là người xem thấy cả màn hình. Script đạt chưa đủ để gửi.
6. **Gửi** link script in ra (host lấy từ `ERP_LINK_HOST`, chưa đặt thì IP Tailscale), đặt ở đầu tin, kèm số kiểm tra đạt và tên các lưu đồ. Nhắc link chỉ mở được khi web dev còn chạy; host Tailscale thì thiết bị cũng phải bật Tailscale, host `127.0.0.1` chỉ mở được trên chính máy này.
7. Ghi kịch bản vào skill `erp-e2e-playwright`.

## 2. Dùng khung

```js
import { makeChecker, openBrowser, SHOTS, WEB } from "./file-attachments-helpers.mjs";
import { createFlowPage, newSharpPage } from "./flow-page.mjs";
import { FLOWS } from "./ten-luong.flows.mjs";      // { A: spec, B: spec }, chưa có shots và checks

const flow = createFlowPage({
  root: SHOTS, name: "ten-luong", title: "Tên trang", web: WEB, flows: FLOWS, checker: makeChecker(),
});
if (flow.rebuild) process.exit(await flow.finish());   // E2E_FLOW_REBUILD=1

const { browser, page: loggedIn } = await openBrowser();
const page = await newSharpPage(browser, loggedIn);    // ảnh nét gấp đôi, giữ phiên đăng nhập
try {
  await flow.shot(page, "A", "save", [[oTen, "Nhập tên"], [nutLuu, "Bấm Lưu"]]);
  await nutLuu.click();
  flow.check("A", "Lưu được phiếu", Boolean(phieu), phieu?.code);
  await flow.shot(page, "A", "posted", [], { show: [bangButToan] });   // ảnh chỉ để xem
} catch (error) {
  flow.check("A", "Chạy hết kịch bản", false, error?.message);
  await flow.shotError(page);
} finally {
  // dọn dữ liệu thử, đóng trình duyệt
}
process.exit(await flow.finish());                     // gọi cuối cùng
```

- Thao tác đi liền với chỗ bấm nên số trên ảnh luôn khớp lời. `null` thay locator khi thao tác không có chỗ bấm.
- Một ô tối đa 3 ảnh, 7 thao tác. Gọi `shot` nhiều lần với cùng tên ô thì ảnh nối tiếp nhau.
- `options`: `show`, `hover`, `keepToast`, `minWidth`, `maxWidth`, `caption`.
- Bước hệ thống tự làm: `kind: "auto"` kèm `result` hoặc `entries` (bút toán).
- Kiểm tra trên điện thoại dùng `flow.check`, không cần ảnh riêng.
- **Chỉ sửa lời:** `E2E_FLOW_REBUILD=1 bun run e2e:<tên>` dựng lại từ ảnh và kết quả của lần chạy đạt gần nhất, không mở ERP, không ghi DB. Ngày chạy trên trang giữ nguyên. Đổi thao tác hay thêm ô có ảnh thì phải chạy đủ.

## 3. Kết quả của `finish`

| Tình huống | Trang | Mã thoát |
|---|---|---|
| Mọi kiểm tra đạt, trang qua script soát, link mở đúng | Thay trang ở `<tên>/`, in link | 0 |
| Có kiểm tra không đạt | Để ở `<tên>.loi/`, trang cũ còn nguyên, **không gửi** | 1 |
| Kiểm tra đạt nhưng trang chưa qua soát (thiếu ảnh, chữ tràn, mũi tên cắt ô) | Để ở `<tên>.loi/` | 1 |
| Trang đạt nhưng link chưa mở được | Đã thay trang; sửa web dev hoặc `VITE_HOST` rồi chạy lại với `E2E_FLOW_REBUILD=1` | 1 |

## 4. An toàn

- Ai trong mạng Tailscale cũng mở được trang mà không cần đăng nhập, và khung ảnh lớn hiện **cả màn hình**. DB demo chép từ dữ liệu thật: màn hình có tên khách, số tài khoản, số tiền thật thì lọc theo mã thử, hoặc làm mờ bằng `page.addStyleTag` trước khi chụp và ghi rõ trong `detail`.
- Chỉ dùng tài khoản `ai-test-*`, dữ liệu kịch bản tự tạo và tự dọn. Không chạy trên staging hay production.
- `.artifacts/` không vào git. Commit kịch bản và file `.flows.mjs`, không commit trang. Không đẩy trang lên dịch vụ ngoài.

## 5. Khi nào không cần

Sửa lỗi không đổi thao tác, E2E chỉ gọi API, refactor, migration, CI: ghi `Trang E2E: N/A (lý do)` trong plan. Script cũ dùng `tour-page.mjs` hoặc `guide-md.mjs` vẫn chạy; khi task chạm tới luồng của nó thì chuyển sang khung này.
