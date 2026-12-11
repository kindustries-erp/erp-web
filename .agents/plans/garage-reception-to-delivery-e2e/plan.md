# Plan test E2E qua MCP: tiếp nhận xe → phiếu dịch vụ → giao xe và xuất phiếu

Trạng thái: bản nháp, chờ duyệt. Cập nhật 2026-12-07.
Cách chạy: chạy tay bằng chrome-devtools MCP. Người dùng đăng nhập sẵn trên trình duyệt MCP.

Cột "Căn cứ" ghi file đã đọc để chốt kỳ vọng:
- **Code**: đã đọc code, kỳ vọng chắc chắn.
- **Thử**: code chưa đủ để chốt, phải thử trên UI.

## 0. Phạm vi

- **Luồng:** phiếu tiếp nhận (`DRAFT → RECEIVED → DELIVERED`) → phiếu dịch vụ tạo từ phiếu tiếp nhận (`INTAKE → QUOTED → IN_PROGRESS → COMPLETED`) → phiếu thu → giao xe → In / Xuất PDF → xuất Excel bảng kê.
- **Ngoài phạm vi:**
  - Xuất kho phụ tùng: UI chưa tạo được phiếu xuất, và phiếu xuất không có `caseId`.
  - Đồng bộ KGara.

## 1. Logic đã đọc (căn cứ cho kỳ vọng)

| # | Quy tắc | Căn cứ |
|---|---|---|
| L1 | Phiếu tiếp nhận: DRAFT → RECEIVED/CANCELLED; RECEIVED → DELIVERED/CANCELLED; DELIVERED và CANCELLED là trạng thái cuối | api `vehicle-receptions-garage/helpers/reception-status.rules.ts` |
| L2 | **Lưu phiếu:** web chặn khi thiếu tên khách, thiếu biển số, hoặc SĐT chưa đủ 9 số sau +84. Toast "Nhập đủ tên khách hàng và biển số", ô SĐT báo "Số điện thoại cần đủ 9 số sau +84" | web `ReceptionDrawer.helper.ts` `isReceptionFormValid`, `garage-customers.locale.ts` |
| L3 | **Khách theo SĐT:** SĐT mới thì API tự tạo khách garage (UI báo "Khách mới: lưu phiếu sẽ tạo khách hàng"). SĐT đã có thì tự gắn khách cũ ("Khách cũ") | api `reception-customer.sync.ts`, `garage-customer-resolver.service.ts`; web `CustomerPhoneField.hook.ts` |
| L4 | **Thiếu ảnh khi nhận xe:** nút xác nhận trong hộp "Xác nhận nhận xe" bị khóa khi thiếu ảnh góc bắt buộc hoặc ảnh cho hạng mục NG. API cũng chặn, trả 400 "Còn thiếu ảnh (…)" | web `ReceptionConfirmModals.tsx`; api `vehicle-reception-workflow.service.ts` |
| L5 | **Nút ở drawer phiếu nháp (nhập một trang):** chân drawer có Đóng, Lưu, Lưu & Nhận xe. Menu có In / Xuất PDF, Tạo phiếu dịch vụ, Hủy phiếu, Xóa | web `ReceptionDrawer.footer.ts` |
| L6 | **Nút ở drawer phiếu đã nhận xe:** chân drawer có Lưu kết quả kiểm tra (khóa khi chưa đổi), **Tạo phiếu dịch vụ** (nút chân drawer, không nằm trong menu), Giao xe. Menu có In / Xuất PDF, Hủy phiếu | như trên |
| L7 | **Điều kiện "Tạo phiếu dịch vụ":** phiếu DRAFT hoặc RECEIVED, chưa gắn phiếu dịch vụ, có quyền sửa phiếu tiếp nhận và quyền tạo GARAGE. Bấm vào thì tự lưu checklist đang sửa, rồi chuyển URL sang `open=new&fromReception=<id>` | web `ReceptionActions.hook.ts`; api `reception-case-link.rules.ts` |
| L8 | **Gọi `case-draft` khi phiếu đã gắn hoặc sai trạng thái:** API trả 409. Drawer tạo phiếu hiện lỗi **ngay trong drawer** (prop `error`), không phải toast | web `useGarageCaseCreate.ts`, `GarageCaseCreateDrawer.tsx` |
| L9 | **Dữ liệu điền sẵn:** biển số, hãng, dòng xe, khách (id, mã, tên, SĐT), yêu cầu, ngày nhận. Không chép hạng mục NG. Server tự ghi `extraData.reception` (id, receptionNo, odometerKm, fuelLevel) | api `reception-to-case.mapper.ts`, `vehicle-reception-case.service.ts` |
| L10 | Tạo phiếu dịch vụ và gắn vào phiếu tiếp nhận trong một transaction. Phiếu mới: `origin=NATIVE`, `status=INTAKE`. Lưu xong có toast "Đã tạo phiếu dịch vụ {code}" và mở drawer phiếu (`open=<id>`) | api `case-command.service.ts`; web `GarageCasesPage.tsx` |
| L11 | **Thoát khỏi drawer tạo phiếu khi đã nhập:** đóng bằng X hoặc Esc thì hỏi xác nhận. **Nút "Hủy" ở chân drawer gọi `onClose` thẳng, không hỏi** | web `GarageCaseCreateDrawer.tsx`, `V2StandardDrawer.hook.ts` `requestClose` |
| L12 | **Đổi trạng thái phiếu dịch vụ ERP:** INTAKE → QUOTED, IN_PROGRESS, CANCELLED; QUOTED → IN_PROGRESS, CANCELLED; IN_PROGRESS → COMPLETED, CANCELLED; COMPLETED → IN_PROGRESS. Sai bảng chuyển thì API trả 400 | api `helpers/kgara-status.map.ts` |
| L13 | **Tiền phiếu:** doanh thu, chi phí, lãi và còn phải thu là `null` cho tới khi COMPLETED. Chi phí lấy từ `partsCost` của dòng (mặc định 0, không lấy từ kho) | api `rules/case-money.rules.ts`, `helpers/case-totals.helper.ts` |
| L14 | **Bảng tiến độ xưởng:** chỉ hiện xe đã "Thêm xe vào bảng" (`workshop_tracked_at`). Phiếu tạo từ phiếu tiếp nhận **không tự lên bảng** | api `case-workshop-track.service.ts`, `case-progress-query.service.ts` |
| L15 | **Phiếu thu:** khi phiếu dịch vụ COMPLETED và còn phải thu lớn hơn 0 thì số tiền được điền sẵn. Nội dung mặc định "1. KH thanh toán", phương thức "Chuyển khoản" | web `garageCaseVoucherDraft.helper.ts`, `garageCaseVoucherCatalog.ts` |
| L16 | **Giao xe:** trước khi giao, web **tự lưu** checklist lúc giao đang sửa (`beforeTransition`). API **không** đòi ảnh lúc giao, **không** kiểm trạng thái hay tiền của phiếu dịch vụ | web `ReceptionActions.hook.ts`; api `vehicle-reception-workflow.service.ts` `deliver` |
| L17 | **Checklist lúc giao:** được tạo khi nhận xe, chép từ checklist lúc nhận | api `receive` → `buildDeliveryChecks` |
| L18 | **In / Xuất PDF:** dùng `react-to-print`, in qua iframe, mở hộp thoại in sau 400 ms. **Không gọi `window.print` của trang chính** | web `ReceptionPrint.hook.ts` |
| L19 | **Thông báo khi nhận xe:** sau khi nhận xe, API xếp hàng tin chăm sóc khách. Tin chỉ gửi khi cấu hình chăm sóc khách đang bật | api `care-reception-notice.service.ts` |
| L20 | **Phiếu dịch vụ bị xóa mềm:** phiếu tiếp nhận vẫn giữ `caseId` và vẫn hiện Số RO, vì `findCaseCodes` không lọc `is_deleted` | api `vehicle-reception-query.service.ts` |
| L21 | **Xuất Excel bảng kê:** có hai chế độ, theo kỳ và theo bộ lọc của bảng. Theo kỳ thì trạng thái mặc định là "Đã kết thúc" | web `GarageCaseExportDrawer*` |

## 2. Chuẩn bị

| # | Việc | Bằng chứng |
|---|---|---|
| P1 | Đọc `PORT` trong `erp/erp-api/.env`, suy ra port web | Ghi port |
| P2 | `SELECT current_database();`. Chỉ chạy trên dev/test/staging | Tên DB |
| P3 | Chạy lại `bun start:dev` và `bun run dev` đúng port | Log không lỗi |
| P4 | Kiểm cấu hình chăm sóc khách. Nếu đang bật thì dùng SĐT giả không có thật (L19) | Ghi trạng thái cấu hình |
| P5 | Đọc cấu hình góc chụp `GET /api/v2/vehicle-check-templates-garage`. Ghi góc bắt buộc và hạng mục "Bắt buộc ảnh khi NG" | Danh sách |
| P6 | Đặt `TAG`. Biển số `E2E-<TAG>`, SĐT mới 9 số (dạng `9xxxxxxxx`), tên `E2E Khách <TAG>` | Bảng mục 6 |
| P7 | Người dùng đăng nhập trên trình duyệt MCP | `take_snapshot` thấy shell |

**Cách dùng MCP:**
- `take_snapshot` → `click`/`fill`/`upload_file`.
- `list_network_requests` và `get_network_request` để xem status và body.
- `list_console_messages` sau mỗi phần.
- `take_screenshot` ở các mốc và khi FAIL.
- Số tiền chỉ so với số API trả về.

## 3. Test case

### A. Vào màn hình
| ID | Thao tác | Kỳ vọng | Căn cứ |
|---|---|---|---|
| A1 | Mở `/garage-cases-v2?tab=receptions` | Tiêu đề "Hoạt động garage", tab "Tiếp nhận xe", nút "Thêm phiếu tiếp nhận". `GET /api/v2/vehicle-receptions-garage` 200 | Code |
| A2 | Kiểm console | Không có lỗi đỏ | Thử |

### B. Tiếp nhận xe (phiếu chính R1)
| ID | Thao tác | Kỳ vọng | Căn cứ |
|---|---|---|---|
| B1 | Bấm "Thêm phiếu tiếp nhận" | Drawer "Phiếu tiếp nhận mới", nhập một trang. Chip Thông tin / Kiểm tra x/y / Ảnh. Chân drawer có Đóng, Lưu, Lưu & Nhận xe | L5 |
| B2 | **Âm:** để trống, bấm "Lưu" | Toast "Nhập đủ tên khách hàng và biển số", không có POST | L2 |
| B3 | **Âm:** nhập tên và biển số, SĐT chỉ 5 số, bấm "Lưu" | Vẫn toast như B2. Ô SĐT báo "Số điện thoại cần đủ 9 số sau +84". Không có POST | L2 |
| B4 | Nhập đủ 9 số SĐT mới | Ô SĐT hiện "Khách mới: lưu phiếu sẽ tạo khách hàng" | L3 |
| B5 | Nhập Hiệu xe, Dòng xe, Kiểu xe Sedan 4 cửa, Số km 12345, Nhiên liệu, Yêu cầu "E2E thay dầu, kiểm tra phanh" | Ô nào cũng giữ đúng giá trị | Thử |
| B6 | Bấm "Tất cả OK", đổi 1 hạng mục "Cần ảnh khi NG" sang NG | Chip "NG 1", hạng mục NG có ô ảnh | Thử |
| B7 | Chụp ảnh cho mọi góc bắt buộc **trừ 1 góc** và chưa chụp ảnh NG. Bấm "Lưu & Nhận xe" | `POST` 201 rồi lưu checklist và tải ảnh. Toast "Đã tạo phiếu tiếp nhận". Hộp "Xác nhận nhận xe" mở, có dòng "Thiếu ảnh góc bắt buộc: …" và "Hạng mục NG chưa có ảnh: …", **nút xác nhận bị khóa** | L4, L5 |
| B8 | Đóng hộp xác nhận | Phiếu vẫn "Nháp", có số phiếu, URL `reception=<id>` | Code |
| B9 | Chụp nốt góc thiếu và ảnh NG, bấm "Lưu & Nhận xe", xác nhận | Hộp xác nhận không còn dòng thiếu. `POST :id/receive` 2xx, toast "Đã nhận xe", badge "Đã nhận xe" | L4 |
| B10 | Xem drawer sau khi nhận xe | Có hai tab "Phiếu tiếp nhận" và "Kiểm tra lúc giao". Phần lúc nhận hiện "Lần kiểm này đã khóa". Chân drawer có "Tạo phiếu dịch vụ" và "Giao xe" | L6, L17 |
| B11 | Đọc body `GET :id` | `customerId` và `customerCode` có giá trị (khách mới đã tạo), `odometerKm=12345`, có 1 NG, đủ ảnh | L3 |
| B12 | **Âm (API):** gọi `POST :id/receive` lần hai bằng `evaluate_script` qua axios của app, hoặc bỏ qua bước này | 409 "Phiếu đang đã nhận xe, không chuyển sang…" | L1 |

### C. Tạo phiếu dịch vụ (C1)
| ID | Thao tác | Kỳ vọng | Căn cứ |
|---|---|---|---|
| C1 | Bấm nút chân drawer "Tạo phiếu dịch vụ" | URL `open=new&fromReception=<R1>`. Drawer "Phiếu dịch vụ mới", phụ đề "Từ phiếu tiếp nhận <số R1>". `GET :id/case-draft` 200 | L6, L7 |
| C2 | Đối chiếu dữ liệu điền sẵn | Biển số, SĐT, mã KH, khách, hãng, dòng xe, yêu cầu, ngày tiếp nhận khớp R1. Bảng hạng mục trống (không chép NG) | L9 |
| C3 | Thêm dòng DV: "E2E Công thay dầu", SL 1, đơn giá 200.000 | Thành tiền 200.000 | Thử |
| C4 | Thêm dòng PT: tìm hàng trong ô Mã SP, chọn 1 gợi ý, SL 2, đơn giá 150.000, chiết khấu 10.000, thuế 8% | Tự điền tên và ĐVT. Thành tiền tạm và Tổng cộng đổi theo | Thử |
| C5 | **Âm:** thêm một dòng trống, bấm Lưu | Toast "Kiểm tra lại các ô báo đỏ trước khi lưu", dòng báo đỏ, không có POST. Xóa dòng trống | Code (`useGarageCaseCreate`) |
| C6 | **Âm:** bấm X (hoặc Esc) khi đã nhập | Hỏi xác nhận đóng. Chọn ở lại thì dữ liệu còn | L11 |
| C7 | **Nghi lỗi:** bấm "Hủy" ở chân drawer khi đã nhập | Theo code: **đóng ngay, mất dữ liệu, không hỏi**. Ghi lại kết quả. Nếu đúng như vậy thì là lỗi UX. Mở lại bằng nút "Tạo phiếu dịch vụ" và nhập lại C3, C4 | L11 |
| C8 | Bấm "Lưu" | `POST /api/v2/vehicle-receptions-garage/<R1>/create-case` 2xx. Toast "Đã tạo phiếu dịch vụ <code>". Drawer chuyển sang C1 (`open=<caseId>`) | L10 |
| C9 | Đọc body `GET /api/v2/cases-garage/<caseId>` | `status=INTAKE`, `origin=NATIVE`, 2 dòng. `extraData.reception` đúng. Doanh thu, lãi, còn phải thu là `null` | L9, L10, L13 |
| C10 | Mở lại R1 | Dòng "Số RO" hiện mã C1, bấm được và mở drawer C1. Chân drawer **không còn** "Tạo phiếu dịch vụ" | L7 |
| C11 | **Âm:** truy cập thẳng `?tab=receptions&open=new&fromReception=<R1>` | `case-draft` 409. Drawer báo lỗi trong thân ("Phiếu tiếp nhận đã gắn phiếu dịch vụ"), nút Lưu bị khóa | L8 |
| C12 | Tab "Phiếu dịch vụ", tìm biển số | Có dòng C1, trạng thái "Tiếp nhận". Các cột tiền để trống, không hiện 0 | L13 |

### D. Làm phiếu dịch vụ
| ID | Thao tác | Kỳ vọng | Căn cứ |
|---|---|---|---|
| D1 | Drawer C1, "Nhập liệu": sửa SL dòng DV thành 2, bấm Lưu | `PUT :id/services/:lineId` 2xx, toast "Đã lưu phiếu", tổng tăng | Code (skill 11c) |
| D2 | Chuyển "Xem phiếu" | Sổ báo giá có 2 dòng, tổng khớp body | Thử |
| D3 | Tab "Tiến độ xưởng" | **Chưa có** xe C1 trên bảng | L14 |
| D4 | "Thêm xe vào bảng", gõ biển số, chọn C1, giữ trạng thái Tiếp nhận | `POST workshop/track` 2xx, thẻ ở cột Tiếp nhận, drawer xe mở | L14 |
| D5 | **Âm:** mở ô trạng thái trong drawer xe | Hoàn thành bị khóa | L12 |
| D6 | Đổi sang Báo giá, rồi Đang làm | Mỗi lần `PATCH :id/status` 2xx, thẻ chuyển cột | L12 |
| D7 | "Cập nhật tiến độ": chọn công đoạn, mô tả, người làm mặc định, "Bây giờ", bấm "Lưu tiến độ" | `POST :id/progress-logs` 2xx, dòng hiện trên "Nhật ký tiến độ" | Thử |
| D8 | Kiểm phiếu thu **trước** khi hoàn thành: drawer C1 → tab Tài chính → "Tạo phiếu thu/chi" | Số tiền **không** được điền sẵn (còn phải thu đang `null`). Đóng modal | L13, L15 |
| D9 | Đổi sang Hoàn thành | `PATCH status` 2xx. Body C1: `COMPLETED`, có doanh thu. Chi phí = 0 (do `partsCost` = 0), còn phải thu = tổng có thuế | L12, L13 |
| D10 | Tạo phiếu thu | Loại Thu, bên trả Khách hàng, nội dung "1. KH thanh toán", phương thức "Chuyển khoản", số tiền = còn phải thu | L15 |
| D11 | Bấm "Lưu phiếu" | `POST /api/v2/cashflow-vouchers-garage` 2xx. Toast "Đã tạo phiếu …". Danh sách có phiếu. "Còn phải thu" = 0 theo body API | Thử |
| D12 | Tab "Chứng từ liên kết" | Sơ đồ có phiếu thu, nút gỡ bị khóa | Code (skill 11b) |

### E. Giao xe và xuất phiếu
| ID | Thao tác | Kỳ vọng | Căn cứ |
|---|---|---|---|
| E1 | Mở R1 → tab "Kiểm tra lúc giao" | Checklist được chép từ lúc nhận, có 1 hạng mục NG | L17 |
| E2 | Đổi NG thành OK, **không** bấm "Lưu kết quả kiểm tra", bấm "Giao xe" rồi xác nhận | Web tự gửi `PUT :id/checks/DELIVERY` trước, rồi `POST :id/deliver` 2xx. Toast "Đã giao xe" | L16 |
| E3 | Xem drawer sau khi giao | Badge "Đã giao xe", có "Ngày giao xe". Không còn nút chân drawer nào để chuyển trạng thái. Menu chỉ còn "In / Xuất PDF". Cả hai lần kiểm đều chỉ đọc | L1, L5, L6 |
| E4 | In: trước khi bấm, `evaluate_script` gắn `MutationObserver`. Khi thấy iframe mới thì thay `iframe.contentWindow.print` bằng hàm ghi `window.__printed = true`. Sau đó bấm "In / Xuất PDF" | `window.__printed === true`. Nếu không chặn được và hộp thoại in của trình duyệt bật lên thì bấm Esc, chụp màn hình rồi ghi PASS có điều kiện | L18 (Thử) |
| E5 | Đọc nội dung bản in trong iframe | "PHIẾU TIẾP NHẬN VÀ BÀN GIAO XE", khách, SĐT, biển số, Số Km 12345, nhiên liệu, yêu cầu, NG, ảnh, dòng ngày giờ Tiếp nhận và Giao xe | Thử |
| E6 | Tab "Phiếu dịch vụ": lọc biển số, bấm "Xuất Excel", chọn chế độ theo bộ lọc của bảng, bấm Xuất | Job tạo 2xx, tự tải file `.xlsx`, lịch sử có dòng mới | L21 |
| E7 | Tải lại trang, mở R1 và C1 | R1 `DELIVERED`, vẫn link C1. C1 `COMPLETED`, đã thu khớp D11 | Code |

### F. Ca biên và các câu hỏi logic (phiếu phụ)
| ID | Kịch bản | Kỳ vọng theo code hiện tại | Căn cứ |
|---|---|---|---|
| F1 | R2 vẫn Nháp → menu "Tạo phiếu dịch vụ" → Lưu | Tạo được (DRAFT hợp lệ). R2 vẫn Nháp | L7 |
| F2 | R3 Đã nhận xe, gắn phiếu dịch vụ C3 đang **Đang làm** → bấm "Giao xe" | **Giao được**, không cảnh báo | L16 |
| F3 | R4 Đã nhận xe, gắn C4 → "Hủy phiếu": nút khóa khi chưa nhập lý do, nhập lý do rồi hủy | R4 `CANCELLED`. C4 **vẫn mở**, không bị hủy theo | L1 |
| F4 | Xóa mềm C2 (của R2) bằng `DELETE /cases-garage/:id`, rồi mở R2 | R2 **vẫn hiện Số RO** của phiếu đã xóa. Bấm vào thì lỗi "Không tìm thấy vụ việc". Không tạo lại được phiếu dịch vụ cho R2 | L20 |
| F5 | R5 nhập SĐT của khách R1 | Ô SĐT hiện "Khách cũ" và tự gắn khách R1. Không tạo khách trùng | L3 |
| F6 | R6 Nháp → "Xóa" | Toast "Đã xóa phiếu", phiếu không còn trong danh sách | L1 |
| F7 | Mobile 390×844: làm lại B1 → B9 rút gọn và E2 | Drawer toàn màn hình. Chụp ảnh, chip, nút chân drawer đều bấm được | Thử |

## 4. Dọn dữ liệu

- **Hủy:** phiếu thu D11 (`POST :id/cancel`) và các phiếu dịch vụ phụ (đổi sang `CANCELLED`). Xóa các phiếu tiếp nhận nháp còn sót.
- **Giữ lại:** R1 đã giao và R4 đã hủy là trạng thái cuối, đánh dấu bằng `E2E-<TAG>`. Khách garage tạo mới cũng còn lại (chưa có API xóa).

## 5. Báo cáo

- Bảng ID → PASS/FAIL kèm request/status, ảnh chụp ở các mốc B7, B9, C8, D9, D11, E2, E4, E6 và mọi bước FAIL.
- Mục F ghi rõ "đúng như code" hoặc "khác code" và chuyển các câu hỏi logic cho chủ sản phẩm quyết định.

## 6. Dữ liệu chạy

| Khóa | Giá trị |
|---|---|
| DB / port API / port web | |
| TAG / biển số / SĐT | |
| R1 / C1 / phiếu thu | |
| Phiếu phụ R2–R6, C2–C4 | |
