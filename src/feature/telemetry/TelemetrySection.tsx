import { EmptyState, ErrorBanner } from "@/shared/common";
import type { TFunction } from "@/shared/types";
import { Button } from "@/shared/ui";
import type { useTelemetry } from "@/telemetry";
import { TelemetryGrid } from "./TelemetryGrid";

type Props = ReturnType<typeof useTelemetry> & { t: TFunction };

export const TelemetrySection = ({
  t,
  telemetry,
  isLoading,
  error,
  refresh,
  live,
  toggleLive,
}: Props) => (
  <section className="section card">
    <div className="section-header">
      <div className="stack">
        <div className="section-title">{t("admin.title")}</div>
        <p className="section-subtitle">{t("admin.subtitle")}</p>
      </div>
      <div className="flex">
        <label className="toggle">
          <input type="checkbox" checked={live} onChange={toggleLive} />
          <span>{t("admin.live")}</span>
        </label>
        <Button variant="ghost" type="button" onClick={() => refresh()}>
          {t("admin.refresh")}
        </Button>
      </div>
    </div>

    {error ? <ErrorBanner message={error.message} translate={t} /> : null}

    {(() => {
      if (isLoading) return <p className="muted">Cargando telemetría...</p>;
      if (telemetry.length === 0) return <EmptyState title={t("admin.empty")} />;
      return <TelemetryGrid telemetry={telemetry} t={t} />;
    })()}
  </section>
);
