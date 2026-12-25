import {
  V2CopyButton,
  V2Input,
  type V2InputProps,
} from "@/v2/shared/components/atoms";
import { cn } from "@/v2/shared/utils/cn";
import { V2_FIELD_SIZE_CLASS } from "@/v2/shared/utils/v2FieldSize";

export interface V2ReadValueProps {
  value: string;
  /** Hiện nút sao chép khi có giá trị */
  copy?: boolean;
}

/**
 * Giá trị chỉ đọc theo kiểu ô nhập, cao bằng ô nhập đứng cạnh. Dùng cho trường bị khóa trong edit mode.
 * Drawer V2 ở view mode KHÔNG dùng component này: render `V2DrawerRowList` (xem `standardize-drawer/references/v2-drawer.md`).
 */
export const V2ReadValue = ({ value, copy = false }: V2ReadValueProps) => (
  <div
    className={cn(
      "flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-surface-muted/50 px-3",
      V2_FIELD_SIZE_CLASS,
    )}
  >
    <span className="min-w-0 truncate">{value || "—"}</span>
    {copy && value && <V2CopyButton value={value} />}
  </div>
);

export interface V2TextFieldProps extends Omit<
  V2InputProps,
  "value" | "onChange"
> {
  /** Chế độ xem: hiện giá trị chỉ đọc thay vì ô nhập */
  viewing: boolean;
  value: string;
  onChange: (value: string) => void;
}

/**
 * Ô nhập ở chế độ sửa (atom `V2Input`, cao theo `V2_FIELD_SIZE_CLASS` như ô chọn và ô ngày); `viewing` chuyển sang `V2ReadValue` (kiểu ô nhập, mã/MST/SĐT/email có nút sao chép).
 * Drawer V2 mới: view mode dùng `V2DrawerRowList`, không dùng `viewing` của component này.
 */
export const V2TextField = ({
  viewing,
  value,
  onChange,
  ...props
}: V2TextFieldProps) =>
  viewing ? (
    <V2ReadValue
      value={value}
      copy={props.type === "email" || props.className?.includes("font-mono")}
    />
  ) : (
    <V2Input
      {...props}
      className={cn(V2_FIELD_SIZE_CLASS, props.className)}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
