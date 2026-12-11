import * as React from "react";

export interface DrawerHeaderProps {
  title: React.ReactNode;
  titleExtra?: React.ReactNode;
  /** Nội dung giữa header, cùng hàng title, chỉ hiện từ md trở lên. */
  headerNav?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  headerExtra?: React.ReactNode;

  // Actions
  onClose: () => void;
  onToggleEdit?: () => void;
  onCancelEdit?: () => void;
  isEditing?: boolean;

  // Fullscreen
  enableFullscreen?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;

  // Pin, Minimize & Mini View
  enablePin?: boolean;
  isPinned?: boolean;
  onTogglePin?: () => void;
  enableMinimize?: boolean;
  onMinimize?: () => void;
  enableMiniView?: boolean;
  onSwitchToMiniView?: () => void;

  // Right panel collapse
  collapsibleRightPanel?: boolean;
  isRightPanelCollapsed?: boolean;
  onToggleRightPanel?: () => void;

  className?: string;
  closeAriaLabel?: string;
  isScrolledTop?: boolean;
}
