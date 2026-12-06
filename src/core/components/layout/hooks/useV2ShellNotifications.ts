import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  notificationsApi,
  type CoreNotification,
} from "@/core/api/notifications";
import { resolveNotificationHref } from "@/v2/app/router/notificationTargetRoutes";
import { navigateV2Url } from "@/v2/shared/utils/v2Url";

/**
 * Hộp thư thông báo của shell (làm mới mỗi 30 giây).
 * Bấm thông báo có đích được hỗ trợ thì mở đúng chứng từ; không thì chỉ đánh dấu đã đọc.
 */
export function useV2ShellNotifications() {
  const { data: inboxData } = useQuery({
    queryKey: ["notifications", "inbox"],
    queryFn: notificationsApi.findInbox,
    refetchInterval: 30000,
  });

  const handleNotificationClick = useCallback((notif: CoreNotification) => {
    const href = resolveNotificationHref(
      notif.target,
      window.location.pathname,
    );
    if (href) navigateV2Url(href);
  }, []);

  return {
    notifications: inboxData?.items ?? [],
    unreadCount: inboxData?.unreadCount ?? 0,
    handleNotificationClick,
  };
}
