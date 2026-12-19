import * as React from "react";
import { V2Button, V2Text } from "@/v2/shared/components";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  ErpHomeCardGuide,
  ErpHomeGuideLink,
} from "../../guide/erpHomeGuide.type";

interface ErpHomeGuideContentProps {
  guide: ErpHomeCardGuide;
  onSelectCard: (cardId: string) => void;
}

/** Nội dung hướng dẫn: mục đích, các bước, lưu ý, trang liên quan và các luồng đi qua. */
export const ErpHomeGuideContent: React.FC<ErpHomeGuideContentProps> = ({
  guide,
  onSelectCard,
}) => {
  const { t } = useV2Translation();

  const renderLinks = (label: string, links: ErpHomeGuideLink[]) =>
    links.length > 0 && (
      <div className="flex flex-wrap items-center gap-1.5">
        <V2Text as="span" variant="body-sm" className="w-24 shrink-0">
          {label}
        </V2Text>
        {links.map((link) => (
          <V2Button
            key={link.id}
            variant="outline"
            size="sm"
            className="min-h-11 md:min-h-8"
            onClick={() => onSelectCard(link.id)}
          >
            {link.title}
          </V2Button>
        ))}
      </div>
    );

  return (
    <div>
      <DrawerSection title={t("v2.erpHome.guide.purpose")} collapsible={false}>
        <V2Text>{guide.purpose}</V2Text>
      </DrawerSection>

      <DrawerSection title={t("v2.erpHome.guide.steps")} collapsible={false}>
        <ol className="space-y-2.5">
          {guide.steps.map((step, index) => (
            <li key={step} className="flex gap-2.5">
              <span
                aria-hidden
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold leading-none tabular-nums text-accent-foreground"
              >
                {index + 1}
              </span>
              <V2Text as="span">{step}</V2Text>
            </li>
          ))}
        </ol>
      </DrawerSection>

      <DrawerSection title={t("v2.erpHome.guide.notes")} collapsible={false}>
        <ul className="list-disc space-y-1.5 pl-5">
          {guide.notes.map((note) => (
            <li key={note}>
              <V2Text as="span">{note}</V2Text>
            </li>
          ))}
        </ul>
      </DrawerSection>

      {guide.previous.length + guide.next.length > 0 && (
        <DrawerSection
          title={t("v2.erpHome.guide.related")}
          collapsible={false}
        >
          <div className="space-y-2">
            {renderLinks(t("v2.erpHome.guide.previous"), guide.previous)}
            {renderLinks(t("v2.erpHome.guide.next"), guide.next)}
          </div>
        </DrawerSection>
      )}

      {guide.flows.length > 0 && (
        <DrawerSection
          title={t("v2.erpHome.guide.cardFlows")}
          collapsible={false}
        >
          <div className="space-y-4">
            {guide.flows.map((flow) => (
              <div key={flow.id}>
                <V2Text weight="semibold">
                  {flow.letter}. {flow.title}
                </V2Text>
                <V2Text variant="body-sm" color="muted" className="mb-1.5">
                  {flow.description}
                </V2Text>
                <ul className="space-y-1">
                  {flow.steps.map((step) => (
                    <li key={step.from}>
                      <V2Text as="span" variant="body-sm">
                        {step.from} → {step.to}
                      </V2Text>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </DrawerSection>
      )}
    </div>
  );
};
