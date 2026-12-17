# Mục lục phiếu: bỏ thanh tiến độ, viền pill, khoảng cách đều, xanh emerald (erp-web)

Track: T1 | Structure: /erp-ui-structure + /standardize-drawer | Consistency Check: đạt
Plane: KINDU-3256 (task KINDU-3257 → 3263), bắt đầu sau KINDU-3240

## 🔎 Tiền lệ trên Plane
- KINDU-3186, 3200, 3210, 3240 (Done): `V2SectionNav`. Quyết định: tạo mới có liên kết.

## Quyết định
- Màu: cách A, đổi token chung `--approve-fg` `#16a34a` → `#059669`, `--approve-bg` `#f0fdf4` → `#ecfdf5` ở theme sáng (toàn app, cả V1 và bản in). `--up-fg` giữ nguyên.

## 📝 Spec
- AC-1: không còn vạch tiến độ dưới mục lục.
- AC-2: viền pill mục đầu không bị khung cuộn che.
- AC-3: nút mục cách mép trên khung cuộn và cách nhóm đầu bằng nhau (12px).
- AC-4: xanh của bước giống env stamp, đồng nhất toàn app.

| AC | Task | Verification |
| :--- | :--- | :--- |
| AC-1 | 3.1.1 | `V2SectionNav.test.tsx`, `V2SectionNav.parts.test.tsx`, E2E H10 |
| AC-2 | 3.1.2 | parts test (`px-px`), E2E H19 |
| AC-3 | 3.1.3 | parts test (lề + mốc dính), E2E H18 (12/12), F1 |
| AC-4 | 3.1.4 | E2E H14 (`rgb(5, 150, 105)`), ảnh B4 |

## 📋 Task
- [x] 3.1.1 Bỏ `V2Progress`, `progress` và `v2ScrollProgress` khỏi nav/hook
- [x] 3.1.2 Khung cuộn `px-px`
- [x] 3.1.3 Nav `-mt-1 sm:-mt-2 md:-mt-[10px]` + `-top-*` cùng giá trị + `-mb-1` (sticky `top-0` làm lề âm mất tác dụng, phát hiện qua H18)
- [x] 3.1.4 Token approve sang emerald-600 (4 file theme + print template)
- [x] 4.1.1 type:check, eslint, prettier, `bun run test` 954 file / 4513 test PASS
- [x] 4.1.2 E2E `garage-cashflow-v2` 38/38 PASS
- [x] 4.2.1 Knowledge sync + `/sync-agents`

## ⏸️ Session Checkpoint
- **Active Task**: `None` (xong, chưa commit)
