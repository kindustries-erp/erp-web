import { useCallback, useMemo } from "react";
import type { V2LeadInfoItem } from "@/v2/shared/components/molecules/v2-table-row-lead-info";
import type { V2LeadInfoConfig } from "../V2StandardTable.type";

interface UseV2LeadInfoParams<T> {
  config?: V2LeadInfoConfig<T>;
  views: {
    leadInfoKeys?: string[];
    setLeadInfoKeys: (keys: string[] | undefined) => void;
  };
}

/** Phần chọn thông tin trong Cài đặt bảng */
export interface V2LeadInfoEditor {
  options: { key: string; label: string }[];
  selectedKeys: string[];
  max: number;
  toggle: (key: string) => void;
  reset: () => void;
  /** Khác mặc định của trang: có nút về mặc định */
  isCustomized: boolean;
}

/** Thông tin đang chọn cho khối nổi: bỏ khóa lạ và khóa trùng, giữ thứ tự chọn, không quá `max`. */
export function useV2LeadInfo<T>({ config, views }: UseV2LeadInfoParams<T>) {
  const { leadInfoKeys, setLeadInfoKeys } = views;

  const items = useMemo<V2LeadInfoItem<T>[]>(() => {
    if (!config) return [];
    return [...new Set(leadInfoKeys ?? config.defaultKeys)]
      .flatMap((key) => config.items.find((item) => item.key === key) ?? [])
      .slice(0, config.max);
  }, [config, leadInfoKeys]);
  const selectedKeys = useMemo(() => items.map(({ key }) => key), [items]);

  const toggle = useCallback(
    (key: string) => {
      if (selectedKeys.includes(key)) {
        setLeadInfoKeys(selectedKeys.filter((k) => k !== key));
      } else if (config && selectedKeys.length < config.max) {
        setLeadInfoKeys([...selectedKeys, key]);
      }
    },
    [config, selectedKeys, setLeadInfoKeys],
  );

  const editor: V2LeadInfoEditor | undefined = config && {
    options: config.items,
    selectedKeys,
    max: config.max,
    toggle,
    reset: () => setLeadInfoKeys(undefined),
    isCustomized: selectedKeys.join() !== config.defaultKeys.join(),
  };

  return { items, selectedKeys, editor };
}
