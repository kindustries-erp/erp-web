import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { V2DrawerLinesTable } from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import { assetMoney } from "../../../domain/fixedAssets.rules";
import {
  COUNT_RESULTS,
  type AssetCountLine,
  type CountResult,
} from "../../../domain/fixedAssets.types";
import { useAssetText } from "../../../hooks/useAssetText";

export type CountLineEdit = Pick<AssetCountLine, "result" | "note">;
const LINES_MAX_HEIGHT = "60vh";

/** Bảng dòng kiểm kê; `editable` thì chọn được kết quả và ghi chú tại dòng. */
export function AssetCountLines({
  lines,
  editable,
  onEdit: edit,
}: {
  lines: AssetCountLine[];
  editable: boolean;
  onEdit: (line: AssetCountLine, patch: Partial<CountLineEdit>) => void;
}) {
  const a = useAssetText();
  const renderCell = (id: string, line: AssetCountLine) => {
    switch (id) {
      case "asset":
        return (
          <div className="min-w-0">
            <V2Text as="p" className="truncate font-medium">
              {line.assetName}
            </V2Text>
            <V2Text as="p" variant="helper" color="muted">
              {line.assetCode}
            </V2Text>
          </div>
        );
      case "holder":
        return (
          [line.holderName, line.location].filter(Boolean).join(" · ") || "—"
        );
      case "remaining":
        return assetMoney(line.remaining);
      case "result":
        return editable ? (
          <V2Combobox
            aria-label={`${a("count.fields.result")} ${line.assetCode}`}
            searchable={false}
            placeholder={a("count.pick")}
            options={COUNT_RESULTS.map((value) => ({
              value,
              label: a(`count.results.${value}`),
            }))}
            value={line.result}
            onValueChange={(v) =>
              edit(line, { result: v as CountResult | null })
            }
          />
        ) : line.result ? (
          a(`count.results.${line.result}`)
        ) : (
          "—"
        );
      default:
        return editable ? (
          <V2Input
            aria-label={`${a("fields.note")} ${line.assetCode}`}
            value={line.note ?? ""}
            onChange={(e) => edit(line, { note: e.target.value || null })}
          />
        ) : (
          (line.note ?? "—")
        );
    }
  };

  return (
    <V2DrawerLinesTable
      ariaLabel={a("count.lines")}
      maxHeight={LINES_MAX_HEIGHT}
      emptyLabel={a("count.noLines")}
      columns={[
        {
          id: "asset",
          header: a("fields.name"),
          grow: true,
          minWidth: 180,
        },
        {
          id: "holder",
          header: a("count.fields.where"),
          width: 170,
          wrap: true,
        },
        {
          id: "remaining",
          header: a("fields.remaining"),
          width: 120,
          align: "right",
        },
        {
          id: "result",
          header: a("count.fields.result"),
          width: 150,
        },
        { id: "note", header: a("fields.note"), width: 190 },
      ]}
      rows={lines}
      getRowKey={(line) => line.id}
      isRowHighlighted={(line) =>
        line.result === "MISSING" || line.result === "DAMAGED"
      }
      renderCell={(col, line) => renderCell(col.id, line)}
    />
  );
}
