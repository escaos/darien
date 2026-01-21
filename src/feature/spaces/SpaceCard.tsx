import { StatusPill } from "@/shared/common";
import type { TFunction } from "@/shared/types";
import { Button } from "@/shared/ui";
import type { Space } from "@/types";

type Props = {
  space: Space;
  onSelect: () => void;
  t: TFunction;
};

export const SpaceCard = ({ space, onSelect, t }: Props) => (
  <div className="card space-card">
    <div className="flex" style={{ justifyContent: "space-between" }}>
      <h3>{space.name}</h3>
      <StatusPill
        value={space.status ?? (space.available ? t("labels.available") : t("labels.occupied"))}
      />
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
    <Button variant="ghost" type="button" onClick={onSelect}>
      {t("spaces.viewDetails")}
    </Button>
  </div>
);
