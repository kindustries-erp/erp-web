import { V2Text } from "@/v2/shared/components/atoms";

export interface V2SubtotalValueProps {
  value: string;
  /** Dòng dưới số chính; `pending` thì tô màu cảnh báo. */
  secondary?: { text: string; pending: boolean };
}

/** Phần số của ô tổng: số chính gạch chân đứt, bên dưới là số thứ hai nếu có. */
export function V2SubtotalValue({ value, secondary }: V2SubtotalValueProps) {
  return (
    <span className="flex flex-col items-end gap-0.5 font-mono tabular-nums">
      <V2Text
        as="span"
        color="inherit"
        className="border-b border-dashed border-current/40 font-mono text-[length:inherit] transition-colors group-hover:border-current group-hover:text-primary"
      >
        {value}
      </V2Text>
      {secondary && (
        <V2Text
          as="span"
          color="inherit"
          className={`whitespace-nowrap font-mono text-[length:inherit] ${secondary.pending ? "text-warning" : "text-muted-fg"}`}
        >
          {secondary.text}
        </V2Text>
      )}
    </span>
  );
}
