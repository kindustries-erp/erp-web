# Menu In báo giá theo trạng thái và mẫu báo giá xe bảo hiểm

Track: V2 (core cases-garage)
Structure: /erp-ui-structure + /erp-api-structure
Plane: KINDU-5916
Tiền lệ: KINDU-4168 (nhóm In báo giá ở menu dòng, Done), tạo mới có liên kết

## Quyết định của user (2026-12-22)
- Phiếu Hoàn thành không còn Báo giá sửa chữa và Xuất Excel báo giá.
- Excel báo giá xe bảo hiểm dùng cùng mẫu với bản in.
- Theo dõi trên Plane.

## Task
- [x] 1.1.1 API: tính chia KHTT/BHTT cho Excel báo giá xe bảo hiểm
- [x] 1.1.2 API: sheet Excel báo giá mẫu bảo hiểm
- [x] 2.1.1 Web: chia KHTT/BHTT từng dòng, sửa số trước thuế phiếu KGara
- [x] 2.1.2 Web: bản in A4 báo giá mẫu bảo hiểm
- [x] 3.1.1 Web: menu In báo giá theo trạng thái ở drawer và bảng
- [/] 4.1.1 QC: E2E in báo giá PASS, type-check, skill đã cập nhật; còn `e2e:garage-case-completion-note` (có ghi DB) chưa chạy, chưa commit

## Bổ sung 2026-12-22: Excel quyết toán

- Hoàn thành và Kết thúc là cùng trạng thái `COMPLETED`, đều có Quyết toán lệnh.
- Quyết toán lệnh và "Xuất Excel quyết toán" có ở mọi phiếu Hoàn thành; xe thường thì phần bảo hiểm bằng 0; file cùng bố cục bản in Quyết toán lệnh.
- API: `GET :id/export/insurance-settlement` (quyền GARAGE READ, `lineSet` như Excel báo giá).
