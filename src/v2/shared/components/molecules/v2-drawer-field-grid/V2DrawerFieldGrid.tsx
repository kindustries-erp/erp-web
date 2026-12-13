import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { DrawerField } from "../v2-drawer-field/DrawerField";
import type {
  V2DrawerFieldGridProps,
  V2DrawerFieldItem,
} from "./V2DrawerFieldGrid.type";

/** Một dòng kiểu nhãn bên trái, ô bên phải; lỗi nằm dưới ô. */
function V2DrawerFieldInlineRow({ field }: { field: V2DrawerFieldItem }) {
  return (
    <div className="grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
      <V2Text
        as="label"
        variant="label"
        required={field.required}
        className="leading-tight text-foreground/85 select-none"
      >
        {field.label}
      </V2Text>
      <div className="min-w-0">{field.render()}</div>
      {field.error && (
        <V2Text
          color="destructive"
          variant="helper"
          className="col-start-2 block leading-tight"
        >
          {field.error}
        </V2Text>
      )}
    </div>
  );
}

/**
 * Lưới trường chuẩn của drawer V2: mỗi ô là một `DrawerField` (nhãn trên ô), hoặc mỗi trường một dòng
 * nhãn bên trái khi `labelPosition="left"`.
 * Dùng chung cho form phiếu nhập, đầu đề đề nghị, đầu đơn mua và panel báo giá garage.
 */
export function V2DrawerFieldGrid({
  fields,
  columns = 2,
  labelPosition = "top",
}: V2DrawerFieldGridProps) {
  if (labelPosition === "left") {
    return (
      <div className="grid gap-y-2">
        {fields.map((field) => (
          <V2DrawerFieldInlineRow key={field.key} field={field} />
        ))}
      </div>
    );
  }

  const gridClass =
    columns === 1
      ? "grid gap-3 grid-cols-1"
      : columns === 4
        ? "grid gap-x-3 gap-y-2 sm:grid-cols-2 lg:grid-cols-4"
        : columns === 3
          ? "grid gap-x-3 gap-y-2 sm:grid-cols-2 lg:grid-cols-3"
          : "grid gap-3 sm:grid-cols-2";

  return (
    <div className={gridClass}>
      {fields.map((field) => (
        <DrawerField
          key={field.key}
          label={field.label}
          required={field.required}
          error={field.error}
          className={columns === 1 ? undefined : field.className}
        >
          {field.render()}
        </DrawerField>
      ))}
    </div>
  );
}
