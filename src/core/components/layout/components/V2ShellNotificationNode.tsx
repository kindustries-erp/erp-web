import React, { type ComponentProps } from "react";
import { Bell } from "lucide-react";
import { useT } from "@/core/i18n";
import { V2Button, V2NotificationPopover } from "@/v2/shared/components";

type NotificationPopoverProps = ComponentProps<typeof V2NotificationPopover>;

interface V2ShellNotificationNodeProps {
  notifications: NotificationPopoverProps["notifications"];
  unreadCount: number;
  onNotificationClick: NotificationPopoverProps["onNotificationClick"];
}

/** Nút chuông thông báo trên thanh shell, kèm chấm đỏ khi có mục chưa đọc. */
export function V2ShellNotificationNode({
  notifications,
  unreadCount,
  onNotificationClick,
}: V2ShellNotificationNodeProps) {
  const t = useT();

  return (
    <V2NotificationPopover
      notifications={notifications}
      unreadCount={unreadCount}
      onNotificationClick={onNotificationClick}
    >
      <V2Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={t("v2.notifications.title", "Thông báo")}
        className="relative w-8 h-8 rounded-lg text-muted-fg hover:text-foreground hover:bg-accent/60 p-0"
      >
        <Bell className="w-[18px] h-[18px] sm:w-4 sm:h-4 text-foreground/85 hover:text-foreground transition-colors" />
        {unreadCount > 0 && (
          <span className="v2-notif-dot absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full ring-2 ring-background" />
        )}
      </V2Button>
    </V2NotificationPopover>
  );
}
