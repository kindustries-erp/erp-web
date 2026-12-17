import { useState } from "react";

import { buildVersionLabels } from "./canvasToolbarProps";
import type { GuideSource } from "./guide/guideTypes";
import type { WorkflowCanvasOption } from "./ToolbarSelect";
import type { WorkflowVersionBannerProps } from "./WorkflowVersionBanner";
import type { WorkflowCanvasDefinition } from "./workflowTypes";
import {
  formatVersionDate,
  resolveWorkflowVersion,
  type WorkflowVersion,
  type WorkflowVersionList,
} from "./workflowVersions";

type Translate = (key: string, fallback: string) => string;

export interface UseV2WorkflowDrawerInput {
  canvases?: Record<string, WorkflowCanvasDefinition>;
  guide?: GuideSource;
  versions?: WorkflowVersionList;
  order: string[];
  initialCanvasId?: string;
  canvasLabels?: Record<string, string>;
  t: Translate;
}

const NO_CANVASES: Record<string, WorkflowCanvasDefinition> = {};

const text = (t: Translate, value: { key: string; fallback: string }) =>
  t(value.key, value.fallback);

/**
 * Trạng thái của drawer sơ đồ: phiên bản và sơ đồ đang xem, lớp chỉ đọc theo từng sơ đồ,
 * ô chọn và dải báo bản cũ. Không có `versions` thì dùng thẳng `canvases` và `guide`.
 * Không dùng useMemo/useCallback thủ công: React Compiler tự ghi nhớ.
 */
export function useV2WorkflowDrawer({
  canvases,
  guide,
  versions,
  order,
  initialCanvasId,
  canvasLabels,
  t,
}: UseV2WorkflowDrawerInput) {
  const [versionId, setVersionId] = useState<string | null>(null);
  const version: WorkflowVersion | null =
    versions && versions.length > 0
      ? resolveWorkflowVersion(versions, versionId)
      : null;
  const activeCanvases = version?.canvases ?? canvases ?? NO_CANVASES;
  const activeGuide = version ? version.guide : guide;
  const activeOrder = order.filter((id) => id in activeCanvases);

  const [selectedId, setSelectedId] = useState<string>(
    initialCanvasId && order.includes(initialCanvasId)
      ? initialCanvasId
      : order[0],
  );
  const activeId = activeOrder.includes(selectedId)
    ? selectedId
    : activeOrder[0];
  const [showReadById, setShowReadById] = useState<Record<string, boolean>>({});

  const canvasOptions: WorkflowCanvasOption[] = activeOrder.map((id) => {
    const canvas = activeCanvases[id];
    const name = text(t, canvas.title);
    return {
      value: id,
      label: canvasLabels?.[id] ?? name,
      description: `${name}: ${text(t, canvas.description)}`,
    };
  });

  const labels = buildVersionLabels(t);
  const versionOptions: WorkflowCanvasOption[] | undefined = versions?.map(
    (item, index) => ({
      value: item.id,
      label:
        index === 0
          ? `${text(t, item.label)} (${labels.current})`
          : text(t, item.label),
      description: `${formatVersionDate(item.releasedOn)}: ${text(t, item.summary)}`,
    }),
  );

  const backToCurrent = () => setVersionId(null);
  const isOld = !!version && !!versions && versions[0].id !== version.id;
  const versionBanner: WorkflowVersionBannerProps | undefined =
    isOld && version
      ? {
          message: `${labels.oldNotice} ${text(t, version.label)} (${formatVersionDate(version.releasedOn)}).`,
          actionLabel: labels.backToCurrent,
          onBackToCurrent: backToCurrent,
        }
      : undefined;

  const selectCanvas = (value: string) => {
    if (order.includes(value)) setSelectedId(value);
  };
  const toggleRead = () => {
    setShowReadById((prev) => ({ ...prev, [activeId]: !prev[activeId] }));
  };

  return {
    activeId,
    canvas: activeCanvases[activeId],
    guide: activeGuide,
    version,
    versionLabel: version ? text(t, version.label) : null,
    canvasOptions,
    selectCanvas,
    versionOptions,
    selectVersion: setVersionId,
    versionBanner,
    showRead: Boolean(showReadById[activeId]),
    toggleRead,
  };
}
