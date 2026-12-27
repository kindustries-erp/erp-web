import { formatGarageMoney } from "@/v2/core/cases-garage";
import { V2Button, V2Skeleton, V2Text } from "@/v2/shared/components";
import { formatIsoDateForDisplay } from "@/v2/shared/components/molecules/v2-form-field";
import type { GarageCashflowStatementLinkController } from "./GarageCashflowStatementLink.hook";

/** Nội dung mục: dòng đang gắn, hoặc số dòng khớp kèm nút gắn. */
export function GarageCashflowStatementLinkContent({
  ctl,
}: {
  ctl: GarageCashflowStatementLinkController;
}) {
  const { k, data, line } = ctl;
  if (ctl.failed)
    return (
      <div className="flex flex-wrap items-center justify-between gap-2">
        <V2Text as="p" role="alert" variant="body-sm" color="destructive">
          {k("loadError")}
        </V2Text>
        <V2Button size="sm" variant="outline" onClick={ctl.retry}>
          {k("retry")}
        </V2Button>
      </div>
    );
  if (!data) return <V2Skeleton className="h-9 w-full" />;
  if (data.linked)
    return (
      <div className="flex items-start justify-between gap-3">
        {line ? (
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-x-2 text-sm">
              <V2Button
                variant="link"
                className="h-auto p-0 font-semibold"
                aria-label={k("openLine", { code: line.voucherCode })}
                onClick={ctl.openLine}
              >
                {line.voucherCode}
              </V2Button>
              <V2Text as="span" variant="body-sm">
                {formatIsoDateForDisplay(line.transDate)}
              </V2Text>
              <V2Text
                as="span"
                variant="body-sm"
                className="font-semibold tabular-nums"
              >
                {formatGarageMoney(line.amount)}
              </V2Text>
            </div>
            <V2Text variant="helper" className="line-clamp-2 break-words">
              {[line.correspondentName, line.description]
                .filter(Boolean)
                .join(" · ")}
            </V2Text>
          </div>
        ) : (
          <V2Text as="p" variant="helper">
            {k("hidden")}
          </V2Text>
        )}
        {ctl.canUnlink && (
          <V2Button size="sm" variant="outline" onClick={ctl.askUnlink}>
            {k("unlink")}
          </V2Button>
        )}
      </div>
    );
  const count = data.suggestionCount;
  const hint = count ? k("matches", { count }) : k("noMatch");
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <V2Text as="p" variant="helper">
        {ctl.needsSource ? k("noSource") : ctl.canLink ? hint : k("notLinked")}
      </V2Text>
      {ctl.canLink && (
        <V2Button size="sm" variant="outline" onClick={ctl.openPicker}>
          {k("link")}
        </V2Button>
      )}
    </div>
  );
}
