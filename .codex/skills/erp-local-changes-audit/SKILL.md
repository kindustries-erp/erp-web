---
name: erp-local-changes-audit
description: "Kiểm tra thay đổi local chưa commit của erp-web có tuân thủ erp-ui-structure không (giới hạn 180 và 250 dòng, cấu trúc Atomic, import một chiều, tên hook, i18n, No Blue, react-query, bảng và drawer chuẩn, template trang và ánh xạ UI tự dựng sang component V2, test đi kèm). Nếu chưa đạt thì lập plan enhance và fix và dừng chờ OK. Khi chạy trước commit/push (erp-git-workflow gọi) thì sửa luôn lỗi trong diff."
---

<!-- GENERATED FILE - DO NOT EDIT. Nguồn canonical (skill): .agents/skills/erp-local-changes-audit/SKILL.md -->

Đọc toàn bộ và làm theo skill canonical tại `.agents/skills/erp-local-changes-audit/SKILL.md` trước khi thực hiện công việc.
Đọc thêm toàn bộ resource (references/, scripts/, assets/) nằm cạnh nguồn canonical khi workflow/skill yêu cầu.
Mọi đường dẫn liên quan được tính từ thư mục chứa nguồn canonical; không sửa wrapper generated này.
