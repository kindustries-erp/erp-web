import React, { useMemo } from "react";

import { V2Text } from "@/v2/shared/components";

import { ToolbarSelect, type WorkflowCanvasOption } from "./ToolbarSelect";

/** Luồng tự động hiển thị trong dropdown (đã dịch). */
export interface WorkflowToolbarFlow {
  id: string;
  letter: string;
  color: string;
  title: string;
  description: string;
}

export interface WorkflowToolbarSelectLabels {
  canvasLabel: string;
  versionLabel: string;
  flowsLabel: string;
  flowAll: string;
  flowAllHint: string;
}

export interface WorkflowToolbarSelectsProps {
  labels: WorkflowToolbarSelectLabels;
  /** Ô chọn sơ đồ; bỏ trống thì ẩn. */
  canvasOptions?: WorkflowCanvasOption[];
  activeCanvasId: string;
  onSelectCanvas?: (canvasId: string) => void;
  /** Phiên bản sơ đồ; chỉ hiện ô chọn khi có từ 2 bản. */
  versionOptions?: WorkflowCanvasOption[];
  activeVersionId?: string;
  onSelectVersion?: (versionId: string) => void;
  flows?: WorkflowToolbarFlow[];
  activeFlow: string | null;
  onSelectFlow: (flowId: string | null) => void;
  portalContainer?: HTMLElement | null;
}

const FLOW_ALL = "all";

/** Các ô chọn đầu toolbar: Sơ đồ, Phiên bản, Luồng tự động. */
export function WorkflowToolbarSelects({
  labels,
  canvasOptions,
  activeCanvasId,
  onSelectCanvas,
  versionOptions,
  activeVersionId,
  onSelectVersion,
  flows,
  activeFlow,
  onSelectFlow,
  portalContainer,
}: WorkflowToolbarSelectsProps) {
  const flowOptions = useMemo<WorkflowCanvasOption[]>(
    () => [
      {
        value: FLOW_ALL,
        label: labels.flowAll,
        description: labels.flowAllHint,
      },
      ...(flows ?? []).map((flow) => ({
        value: flow.id,
        label: `${flow.letter}. ${flow.title}`,
        description: flow.description,
      })),
    ],
    [flows, labels.flowAll, labels.flowAllHint],
  );
  const showVersions =
    !!versionOptions &&
    versionOptions.length > 1 &&
    !!activeVersionId &&
    !!onSelectVersion;

  return (
    <>
      {canvasOptions && onSelectCanvas && (
        <>
          <V2Text as="span" variant="body-sm" weight="semibold">
            {labels.canvasLabel}
          </V2Text>
          <ToolbarSelect
            options={canvasOptions}
            value={activeCanvasId}
            onChange={onSelectCanvas}
            label={labels.canvasLabel}
            portalContainer={portalContainer}
            className="w-36"
          />
        </>
      )}
      {showVersions && (
        <>
          <V2Text
            as="span"
            variant="body-sm"
            weight="semibold"
            className="ml-1"
          >
            {labels.versionLabel}
          </V2Text>
          <ToolbarSelect
            options={versionOptions}
            value={activeVersionId}
            onChange={onSelectVersion}
            label={labels.versionLabel}
            portalContainer={portalContainer}
            className="w-56"
          />
        </>
      )}
      {flows && flows.length > 0 && (
        <>
          <V2Text
            as="span"
            variant="body-sm"
            weight="semibold"
            className="ml-1"
          >
            {labels.flowsLabel}
          </V2Text>
          <ToolbarSelect
            options={flowOptions}
            value={activeFlow ?? FLOW_ALL}
            onChange={(value) =>
              onSelectFlow(value === FLOW_ALL ? null : value)
            }
            label={labels.flowsLabel}
            portalContainer={portalContainer}
            className="w-48"
          />
        </>
      )}
    </>
  );
}
