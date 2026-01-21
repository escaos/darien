import type { useReservations } from "@/reservations";
import { EmptyState, ErrorBanner } from "@/shared/common";
import type { TFunction } from "@/shared/types";
import { Button } from "@/shared/ui";
import type { Reservation } from "@/types";
import { ReservationsTable } from "./ReservationsTable";

type Props = {
  t: TFunction;
  reservationsApi: ReturnType<typeof useReservations>;
};

export const ReservationsSection = ({ t, reservationsApi }: Props) => {
  const { reservations, page, totalPages, setPage, isLoading, error, refresh, remove } =
    reservationsApi;

  const handleDelete = async (reservation: Reservation) => {
    const confirmed = globalThis.confirm(t("reservations.confirmDelete"));
    if (!confirmed) return;
    try {
      await remove(reservation.id);
    } catch {
      // handled upstream
    }
  };

  return (
    <section className="section card">
      <div className="section-header">
        <div className="stack">
          <div className="section-title">{t("reservations.title")}</div>
          <p className="section-subtitle">{t("reservations.subtitle")}</p>
        </div>
        <Button variant="ghost" type="button" onClick={refresh} disabled={isLoading}>
          {t("reservations.refresh")}
        </Button>
      </div>

      {error ? <ErrorBanner message={error.message} translate={t} /> : null}

      {(() => {
        if (isLoading) return <p className="muted">Cargando reservas...</p>;
        if (reservations.length === 0) return <EmptyState title={t("reservations.empty")} />;
        return (
          <>
            <ReservationsTable reservations={reservations} onDelete={handleDelete} t={t} />
            <div className="pager">
              <Button
                variant="secondary"
                type="button"
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page <= 1}
              >
                ←
              </Button>
              <span className="muted">
                {page} / {totalPages}
              </span>
              <Button
                variant="secondary"
                type="button"
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page >= totalPages}
              >
                →
              </Button>
            </div>
          </>
        );
      })()}
    </section>
  );
};
