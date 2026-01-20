"use client";

type Props = {
  value?: string;
};

export const StatusPill = ({ value }: Props) => {
  const normalized = value?.toLowerCase();
  const variant =
    normalized === "available" || normalized === "confirmada" || normalized === "confirmed"
      ? "success"
      : normalized === "pending" || normalized === "pendiente"
        ? "warning"
        : normalized === "occupied" ||
            normalized === "maintenance" ||
            normalized === "cancelled" ||
            normalized === "offline"
          ? "danger"
          : "neutral";

  return <span className={`pill ${variant}`}>{value ?? "N/D"}</span>;
};
