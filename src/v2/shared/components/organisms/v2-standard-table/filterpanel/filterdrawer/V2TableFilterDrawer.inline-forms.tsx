import * as React from "react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import type { V2FilterGroupItem } from "@/v2/shared/components/molecules/v2-view-mode-combobox";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { V2FilterPresetDraft } from "../../hooks/V2StandardTable.filterpresets.hook";
import type { V2ViewSubmitInput } from "../../hooks/V2StandardTable.views.hook";
import { hasConditions, toPresetQuery } from "../../utils/v2FilterPresets";

export interface V2InlineCreateFilterFormProps {
  query: V2TableQuery;
  groupOptions?: V2FilterGroupItem[];
  defaultGroupKey?: string;
  isNameTaken: (name: string) => boolean;
  onSubmit: (draft: V2FilterPresetDraft) => void;
  onCancel: () => void;
}

/** Form tạo nhanh bộ lọc đã lưu ngay trong tab Cột của drawer. */
export const V2InlineCreateFilterForm: React.FC<
  V2InlineCreateFilterFormProps
> = ({
  query,
  groupOptions = [],
  defaultGroupKey,
  isNameTaken,
  onSubmit,
  onCancel,
}) => {
  const { t } = useV2Translation();
  const [name, setName] = React.useState("");
  const [groupKey, setGroupKey] = React.useState(defaultGroupKey);
  const [error, setError] = React.useState<string | null>(null);
  const presetQuery = React.useMemo(() => toPresetQuery(query), [query]);
  const canSave = hasConditions(presetQuery);

  React.useEffect(() => {
    if (
      canSave &&
      error ===
        t("v2.table.filterPresetEmpty", "Thêm ít nhất một điều kiện lọc để lưu")
    ) {
      setError(null);
    }
  }, [canSave, error, t]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError(
        t("v2.table.filterPresetNameRequired", "Vui lòng nhập tên bộ lọc"),
      );
      return;
    }
    if (isNameTaken(trimmed)) {
      setError(
        t("v2.table.filterPresetNameDuplicate", "Tên bộ lọc đã tồn tại"),
      );
      return;
    }
    if (!canSave) {
      setError(
        t(
          "v2.table.filterPresetEmpty",
          "Thêm ít nhất một điều kiện lọc để lưu",
        ),
      );
      return;
    }
    onSubmit({ label: trimmed, groupKey, query: presetQuery });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-border/60 bg-surface-subtle/50 p-3"
    >
      <V2Stack gap="sm">
        <V2Text variant="body-sm" weight="semibold">
          {t("v2.table.filterPresetCreateTitle", "Tạo bộ lọc")}
        </V2Text>
        <V2Input
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            if (error) setError(null);
          }}
          placeholder={t(
            "v2.table.filterPresetNamePlaceholder",
            "Nhập tên bộ lọc",
          )}
          autoFocus
        />
        {groupOptions.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {groupOptions.map((item) => (
              <V2Button
                key={item.key}
                type="button"
                size="xs"
                variant={groupKey === item.key ? "secondary" : "ghost"}
                onClick={() => setGroupKey(item.key)}
              >
                {item.label}
              </V2Button>
            ))}
          </div>
        )}
        {!canSave && !error && (
          <V2Text variant="caption" color="muted">
            {t(
              "v2.table.filterPresetSelectConditionHint",
              "Chọn ít nhất một điều kiện lọc bên dưới rồi lưu",
            )}
          </V2Text>
        )}
        {error && (
          <V2Text variant="caption" className="text-destructive">
            {error}
          </V2Text>
        )}
        <div className="flex items-center justify-end gap-1.5">
          <V2Button type="button" size="xs" variant="ghost" onClick={onCancel}>
            {t("v2.common.cancel", "Hủy")}
          </V2Button>
          <V2Button type="submit" size="xs" variant="primary">
            {t("v2.table.saveCurrentFilter", "Lưu bộ lọc")}
          </V2Button>
        </div>
      </V2Stack>
    </form>
  );
};

export interface V2InlineCreateViewFormProps {
  visibleKeys: string[];
  groupOptions?: V2FilterGroupItem[];
  defaultFilterKey?: string;
  isNameTaken: (name: string) => boolean;
  onSubmit: (input: V2ViewSubmitInput) => void;
  onCancel: () => void;
}

/** Form tạo nhanh chế độ xem ngay trong tab Hiển thị cột của drawer. */
export const V2InlineCreateViewForm: React.FC<V2InlineCreateViewFormProps> = ({
  visibleKeys,
  groupOptions = [],
  defaultFilterKey,
  isNameTaken,
  onSubmit,
  onCancel,
}) => {
  const { t } = useV2Translation();
  const [name, setName] = React.useState("");
  const [filterKey, setFilterKey] = React.useState(defaultFilterKey);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError(t("v2.table.viewNameRequired", "Vui lòng nhập tên chế độ xem"));
      return;
    }
    if (isNameTaken(trimmed)) {
      setError(t("v2.table.viewNameDuplicate", "Tên chế độ xem đã tồn tại"));
      return;
    }
    if (visibleKeys.length === 0) {
      setError(t("v2.table.viewColumnsRequired", "Chọn ít nhất 1 cột"));
      return;
    }
    onSubmit({ name: trimmed, visibleKeys, filterKey });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-border/60 bg-surface-subtle/50 p-3"
    >
      <V2Stack gap="sm">
        <V2Text variant="body-sm" weight="semibold">
          {t("v2.table.createViewPreset", "Tạo chế độ xem mới")}
        </V2Text>
        <V2Input
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            if (error) setError(null);
          }}
          placeholder={t("v2.table.viewNamePlaceholder", "Nhập tên chế độ xem")}
          autoFocus
        />
        {groupOptions.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {groupOptions.map((item) => (
              <V2Button
                key={item.key}
                type="button"
                size="xs"
                variant={filterKey === item.key ? "secondary" : "ghost"}
                onClick={() => setFilterKey(item.key)}
              >
                {item.label}
              </V2Button>
            ))}
          </div>
        )}
        {error && (
          <V2Text variant="caption" className="text-destructive">
            {error}
          </V2Text>
        )}
        <div className="flex items-center justify-end gap-1.5">
          <V2Button type="button" size="xs" variant="ghost" onClick={onCancel}>
            {t("v2.common.cancel", "Hủy")}
          </V2Button>
          <V2Button type="submit" size="xs" variant="primary">
            {t("v2.table.saveViewPreset", "Lưu chế độ xem")}
          </V2Button>
        </div>
      </V2Stack>
    </form>
  );
};
