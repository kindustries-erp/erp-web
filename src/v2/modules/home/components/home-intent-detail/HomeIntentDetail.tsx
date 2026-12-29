import * as React from "react";
import { ArrowUpRight, Lock } from "lucide-react";
import { V2Button, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { HomeIntentView } from "../home-intent-list/HomeIntentList.type";

export interface HomeIntentDetailProps {
  intent: HomeIntentView;
}

/** Nội dung một câu "Tôi muốn…": các bước, phần chưa làm được và nút mở trang. */
export const HomeIntentDetail: React.FC<HomeIntentDetailProps> = ({
  intent,
}) => {
  const { t } = useV2Translation();
  return (
    <>
      {intent.steps.length > 0 && (
        <ol className="list-decimal space-y-1.5 pl-4">
          {intent.steps.map((step) => (
            <li key={step}>
              <V2Text as="span" variant="body-sm">
                {step}
              </V2Text>
            </li>
          ))}
        </ol>
      )}
      {intent.workaround && (
        <div className="rounded-md border border-border/60 bg-muted/40 p-2.5">
          <V2Text as="p" variant="caption" weight="semibold">
            {t("v2.home.process.workaround", "Phần chưa làm được")}
          </V2Text>
          <V2Text as="p" variant="caption" color="muted">
            {intent.workaround}
          </V2Text>
        </div>
      )}
      {intent.targets.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {intent.targets.map((target) =>
            target.lockedReason ? (
              <V2Button
                key={target.key}
                type="button"
                variant="outline"
                size="xs"
                disabled
                title={target.lockedReason}
                leftIcon={<Lock className="h-3.5 w-3.5" />}
              >
                {target.label}
              </V2Button>
            ) : (
              <V2Button key={target.key} asChild variant="outline" size="xs">
                <a
                  href={target.href}
                  onClick={(e) => {
                    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
                    e.preventDefault();
                    target.onOpen();
                  }}
                >
                  {t("v2.home.process.openTarget", { title: target.label })}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </V2Button>
            ),
          )}
        </div>
      )}
    </>
  );
};
