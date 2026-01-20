import { LanguageSwitch } from "@/shared/layout";
import { Button } from "@/shared/ui";
import type { TFunction } from "@/shared/types";

type Props = {
  t: TFunction;
  currentApiUrl: string;
  onRefresh: () => void;
};

export const HeaderSection = ({ t, currentApiUrl, onRefresh }: Props) => (
  <header className="header">
    <div className="stack">
      <div className="title">{t("app.title")}</div>
      <p className="subtitle">{t("app.subtitle")}</p>
      <p className="muted">
        API: <span className="pill neutral">{currentApiUrl}</span>
      </p>
    </div>
    <div className="stack" style={{ alignItems: "flex-end" }}>
      <LanguageSwitch />
      <div className="flex gap-2">
        <Button variant="secondary" type="button" onClick={onRefresh}>
          {t("spaces.refresh")}
        </Button>
      </div>
    </div>
  </header>
);
