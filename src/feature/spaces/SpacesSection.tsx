import { EmptyState, ErrorBanner } from "@/shared/common";
import type { TFunction } from "@/shared/types";
import { Button } from "@/shared/ui";
import type { useSpaces } from "@/spaces";
import { SpaceCard } from "./SpaceCard";
import { SpaceDetails } from "./SpaceDetails";

type Props = ReturnType<typeof useSpaces> & { t: TFunction };

export const SpacesSection = ({
  t,
  spaces,
  isLoading,
  error,
  refresh,
  selectSpace,
  selectedSpace,
  clearSelection,
  detailLoading,
  detailError,
}: Props) => (
  <section className="section card">
    <div className="section-header">
      <div className="stack">
        <div className="section-title">{t("spaces.title")}</div>
        <p className="section-subtitle">{t("spaces.subtitle")}</p>
      </div>
      <Button variant="ghost" type="button" onClick={refresh} disabled={isLoading}>
        {t("spaces.refresh")}
      </Button>
    </div>

    {error ? <ErrorBanner message={error.message} translate={t} /> : null}

    {(() => {
      if (isLoading) return <p className="muted">Cargando espacios...</p>;
      if (spaces.length === 0) return <EmptyState title={t("spaces.empty")} />;
      return (
        <div className="cards-grid">
          {spaces.map((space) => (
            <SpaceCard key={space.id} space={space} onSelect={() => selectSpace(space.id)} t={t} />
          ))}
        </div>
      );
    })()}

    {selectedSpace ? (
      <div className="card" style={{ marginTop: 12 }}>
        <div className="section-header">
          <div className="section-title">{t("actions.details")}</div>
          <Button variant="secondary" type="button" onClick={clearSelection}>
            {t("spaces.closeDetails")}
          </Button>
        </div>
        {(() => {
          if (detailLoading) return <p className="muted">Cargando...</p>;
          if (detailError) return <ErrorBanner message={detailError.message} translate={t} />;
          return <SpaceDetails space={selectedSpace} t={t} />;
        })()}
      </div>
    ) : null}
  </section>
);
