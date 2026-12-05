import type { ReactNode } from "react";
import { NotFound } from "@/pages/NotFound";
import { ErrorPage } from "@/shared/components/ErrorPage";
import { getFirstPermittedPage } from "./getFirstPermittedPage";
import { resolveShellFallback } from "./shellFallback";

export interface ShellFallbackViewProps {
  profileLoaded: boolean;
  loader: ReactNode;
}

/** Nội dung shell khi chưa có tab active: loader, 403 hoặc 404. */
export function ShellFallbackView({
  profileLoaded,
  loader,
}: ShellFallbackViewProps) {
  const fallback = resolveShellFallback({
    pathname: window.location.pathname,
    search: window.location.search,
    profileLoaded,
    firstPage: getFirstPermittedPage(),
  });
  if (fallback === "notfound") return <NotFound />;
  if (fallback === "forbidden") return <ErrorPage code="403" />;
  return <>{loader}</>;
}
