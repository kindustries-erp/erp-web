# Thu chi garage V2: gộp tab Thông tin và Chuyển khoản & QR thành một form có mục lục

Story KINDU-3186 (liên quan KINDU-3159) | Track T1 | Branch `erp-master` (`erp-web`) | Structure `/erp-ui-structure` + `/standardize-drawer`

## Quyết định đã chốt
1. Tạo/sửa: không có tab; một form có thanh mục lục dính (`V2SectionNav`): Thông tin phiếu · Đối tượng và xe · Chuyển khoản & QR · Đính kèm · Ghi chú. Bấm chip thì cuộn tới nhóm (mở nhóm đang thu gọn), chip đang xem được tô, chip có chấm đỏ khi nhóm lỗi; lưu lỗi cuộn về nhóm lỗi đầu tiên.
2. Xem: tab Chi tiết | Trừ công nợ; QR là một nhóm trong Chi tiết, có mục lục.
3. Quy tắc 3 cấp cho drawer V2: tab chính = dữ liệu khác nhau; tab phụ (leftTabs/rightTabs, chỉ 2 cột) = tập dữ liệu riêng trong panel; mục lục = các nhóm của một form lưu cùng nhau. Tối đa 2 thanh điều hướng cùng hiện.
4. Chuyển `ReceptionOnePage` sang `V2SectionNav` để Story sau.

## Tasks
- 1.0.1 Quét tiền lệ, chốt thiết kế.
- 3.1.1 Shared molecule `V2SectionNav` (helper, hook, test, story).
- 3.1.2 `DrawerSection` prop `sectionKey` + `useDrawerSection` (mở khi nhận sự kiện reveal).
- 3.2.1 Core `GarageCaseVoucherForm`: `transferSlot`, `GarageVoucherNavKey`, `garageVoucherErrorSections`.
- 3.3.1 Module drawer tạo/sửa: một form + mục lục, `useGarageCashflowSectionNav`, lưu lỗi cuộn.
- 3.3.2 Module drawer xem: tab Chi tiết | Trừ công nợ, mục lục trong Chi tiết.
- 4.1.1 QC: type:check, eslint, `bun run test`, kích thước file.
- 4.1.2 QC E2E: `e2e:garage-cashflow-v2` (G1, H5b, H6, H7, H8, B4, F1), `e2e:garage-cashflow-splits`.
- 4.2.1 Knowledge sync: `standardize-drawer/references/v2-drawer.md`, SKILL module `cashflow-vouchers-garage`, `erp-e2e-playwright`, `/sync-agents`.

## Acceptance Criteria
- AC-1 Tạo/sửa không có tab drawer; 5 nhóm theo thứ tự trên trong một form.
- AC-2 Bấm chip cuộn tới nhóm, chip đang xem có `aria-current="location"`.
- AC-3 Nhóm lỗi có chấm đỏ; lưu lỗi cuộn tới nhóm lỗi đầu tiên.
- AC-4 Sửa QR vẫn tính `dirty`, payload đủ `qr*`.
- AC-5 Xem: 2 tab, QR nằm trong Chi tiết.
- AC-6 Không bao giờ quá 2 thanh điều hướng cùng hiện.
