import { StatusPill } from "@/shared/common";
import type { TFunction } from "@/shared/types";
import { formatDate } from "@/shared/utils";
import type { Telemetry } from "@/types";

type Props = {
  telemetry: Telemetry[];
  t: TFunction;
};

export const TelemetryGrid = ({ telemetry, t }: Props) => (
  <div className="cards-grid">
    {telemetry.map((item) => (
      <div key={`${item.deviceId}-${item.spaceId}`} className="card space-card">
        <div className="flex" style={{ justifyContent: "space-between" }}>
          <div>
            <h3>{item.spaceId ?? "N/D"}</h3>
            <p className="muted">{item.deviceId}</p>
          </div>
          <StatusPill value={item.status} />
        </div>
        <div className="chip-group">
          {item.temperature === undefined ? null : (
            <span className="badge">
              <strong>{t("labels.temperature")}:</strong> {item.temperature}°C
            </span>
          )}
          {item.humidity === undefined ? null : (
            <span className="badge">
              <strong>{t("labels.humidity")}:</strong> {item.humidity}%
            </span>
          )}
          {item.battery === undefined ? null : (
            <span className="badge">
              <strong>{t("labels.battery")}:</strong> {item.battery}%
            </span>
          )}
          {item.occupancy === undefined ? null : (
            <span className="badge">
              <strong>{t("labels.occupancy")}:</strong> {item.occupancy}
            </span>
          )}
        </div>
        {item.updatedAt ? (
          <small className="muted">
            {t("labels.lastUpdate")}: {formatDate(item.updatedAt)}
          </small>
        ) : null}
      </div>
    ))}
  </div>
);
