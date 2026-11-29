import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { V2AlertBanner } from "@/v2/shared/components/molecules/v2-alert-banner";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

interface ProfileImpersonationSectionProps {
  actorEmail?: string;
  onStop: () => void;
}

export function ProfileImpersonationSection({
  actorEmail,
  onStop,
}: ProfileImpersonationSectionProps) {
  const { t } = useV2Translation();

  return (
    <DrawerSection title={t("v2.authProfile.impersonation.sectionTitle")}>
      <div className="flex flex-col gap-3">
        <V2AlertBanner className="bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300">
          <div className="space-y-1">
            <V2Text variant="body-sm" className="font-medium block">
              {t("v2.authProfile.impersonation.activeNotice")}
            </V2Text>
            <V2Text variant="caption" className="block opacity-85">
              {t("v2.authProfile.impersonation.actorLabel")}:{" "}
              {actorEmail || "—"}
            </V2Text>
          </div>
        </V2AlertBanner>
        <V2Button
          type="button"
          variant="outline"
          className="w-full min-h-[44px] md:min-h-[36px]"
          onClick={onStop}
        >
          {t("v2.authProfile.impersonation.stopButton")}
        </V2Button>
      </div>
    </DrawerSection>
  );
}
