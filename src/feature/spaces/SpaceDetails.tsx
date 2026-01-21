import { StatusPill } from "@/shared/common";
import type { TFunction } from "@/shared/types";
import type { Space } from "@/types";

type Props = {
  space: Space;
  t: TFunction;
};

export const SpaceDetails = ({ space, t }: Props) => (
  <div className="stack">
    <div className="flex" style={{ justifyContent: "space-between" }}>
      <h3>{space.name}</h3>
      <StatusPill value={space.status} />
    </div>
    {space.description ? <p className="muted">{space.description}</p> : null}
    <div className="chip-group">
      {space.capacity ? (
        <span className="badge">
          <strong>{t("labels.capacity")}:</strong> {space.capacity}
        </span>
      ) : null}
      {space.location ? (
        <span className="badge">
          <strong>{t("labels.location")}:</strong> {space.location}
        </span>
      ) : null}
      {space.amenities?.length ? (
        <span className="badge">
          <strong>{t("labels.amenities")}:</strong> {space.amenities.join(", ")}
        </span>
      ) : null}
    </div>
  </div>
);
