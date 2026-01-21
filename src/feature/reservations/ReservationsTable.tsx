import { StatusPill } from "@/shared/common";
import type { TFunction } from "@/shared/types";
import { Button } from "@/shared/ui";
import { formatDate } from "@/shared/utils";
import type { Reservation } from "@/types";

type Props = {
  reservations: Reservation[];
  onDelete: (reservation: Reservation) => void;
  t: TFunction;
};

export const ReservationsTable = ({ reservations, onDelete, t }: Props) => (
  <div className="card">
    <div className="overflow-x-auto">
      <table className="table w-full min-w-[640px]">
        <thead>
          <tr>
            <th>{t("form.user")}</th>
            <th>{t("form.space")}</th>
            <th>{t("labels.status")}</th>
            <th>{t("form.start")}</th>
            <th>{t("form.end")}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {reservations.map((reservation) => (
            <tr key={reservation.id}>
              <td>
                <div className="stack">
                  <span>{reservation.userName}</span>
                  {reservation.userEmail ? (
                    <small className="muted">{reservation.userEmail}</small>
                  ) : null}
                </div>
              </td>
              <td>{reservation.spaceName ?? reservation.spaceId}</td>
              <td>
                <StatusPill value={reservation.status} />
              </td>
              <td>
                <div className="stack">
                  <span>{formatDate(reservation.startTime)}</span>
                </div>
              </td>
              <td>
                <div className="stack">
                  <span>{formatDate(reservation.endTime)}</span>
                </div>
              </td>
              <td style={{ textAlign: "right" }}>
                <Button variant="secondary" type="button" onClick={() => onDelete(reservation)}>
                  {t("reservations.delete")}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
