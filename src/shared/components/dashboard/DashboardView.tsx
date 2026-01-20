"use client";

import { ReservationFormSection ,ReservationsSection, useReservations } from "@/reservations";
import { useI18n } from "@/shared/context";
import { useSpaces, SpacesSection } from "@/spaces";
import { useTelemetry, TelemetrySection } from "@/telemetry";
import { memo } from "react";
import { HeaderSection } from "./HeaderSection";

const DashboardView_ = () => {
  const { t } = useI18n();
  const spacesApi = useSpaces();
  const reservationsApi = useReservations();
  const telemetryApi = useTelemetry();

  const currentApiUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";

  return (
    <main className="container">
      <HeaderSection
        t={t}
        currentApiUrl={currentApiUrl}
        onRefresh={() => {
          spacesApi.refresh();
          reservationsApi.refresh();
        }}
      />

      <SpacesSection t={t} {...spacesApi} />
      <ReservationsSection t={t} reservationsApi={reservationsApi} />
      <ReservationFormSection
        t={t}
        spaces={spacesApi.spaces}
        action={reservationsApi.action}
        onCreate={reservationsApi.create}
      />
      <TelemetrySection t={t} {...telemetryApi} />
    </main>
  );
};

export const DashboardView = memo(DashboardView_);