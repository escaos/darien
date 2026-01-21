"use client";

import {
  ReservationFormSection,
  ReservationsSection,
  useReservations,
} from "@/feature/reservations";
import { SpacesSection, useSpaces } from "@/feature/spaces";
import { TelemetrySection, useTelemetry } from "@/feature/telemetry";
import { useI18n } from "@/shared/context";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
  Textarea,
} from "@/shared/ui";
import { memo, useMemo, useState, useTransition } from "react";
import { HeaderSection } from "./HeaderSection";

const DashboardView_ = () => {
  const { t } = useI18n();
  const spacesApi = useSpaces();
  const reservationsApi = useReservations();
  const telemetryApi = useTelemetry();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const initialForm = useMemo(
    () => ({
      name: "",
      capacity: "",
      description: "",
      location: "",
      placeNumber: "",
      reference: "",
    }),
    [],
  );
  const [form, setForm] = useState(initialForm);

  const currentApiUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";

  const handleDialogChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      setForm(initialForm);
      spacesApi.action.clearError();
    }
  };

  const handleCreateSpace = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    spacesApi.action.clearError();
    startTransition(async () => {
      try {
        await spacesApi.create({
          name: form.name.trim(),
          capacity: Number(form.capacity),
          description: form.description.trim() || undefined,
          location: form.location.trim() || undefined,
          placeNumber: form.placeNumber.trim(),
          reference: form.reference.trim() || undefined,
        });
        setIsDialogOpen(false);
        setForm(initialForm);
      } catch {
        // Error state is already handled in the hook
      }
    });
  };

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

      <div className="flex justify-end mb-4">
        <Dialog open={isDialogOpen} onOpenChange={handleDialogChange}>
          <DialogTrigger asChild>
            <Button type="button">Create space</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create space</DialogTitle>
              <DialogDescription>
                Provide the space details to add it to the system.
              </DialogDescription>
            </DialogHeader>
            <form className="stack" onSubmit={handleCreateSpace}>
              <div className="input-group">
                <Label htmlFor="space-name">Space name</Label>
                <Input
                  id="space-name"
                  value={form.name}
                  onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                  required
                />
              </div>
              <div className="input-group">
                <Label htmlFor="place-number">Place number</Label>
                <Input
                  id="place-number"
                  value={form.placeNumber}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, placeNumber: event.target.value }))
                  }
                  required
                />
              </div>
              <div className="input-group">
                <Label htmlFor="space-capacity">{t("labels.capacity")}</Label>
                <Input
                  id="space-capacity"
                  type="number"
                  min={0}
                  value={form.capacity}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, capacity: event.target.value }))
                  }
                  required
                />
              </div>
              <div className="input-group">
                <Label htmlFor="space-location">{t("labels.location")}</Label>
                <Input
                  id="space-location"
                  value={form.location}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, location: event.target.value }))
                  }
                />
              </div>
              <div className="input-group">
                <Label htmlFor="space-reference">Reference</Label>
                <Input
                  id="space-reference"
                  value={form.reference}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, reference: event.target.value }))
                  }
                />
              </div>
              <div className="input-group">
                <Label htmlFor="space-description">Description</Label>
                <Textarea
                  id="space-description"
                  value={form.description}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, description: event.target.value }))
                  }
                />
              </div>
              {spacesApi.action.error ? (
                <div className="alert">
                  {t(spacesApi.action.error.messageId ?? spacesApi.action.error.message)}
                </div>
              ) : null}
              <DialogFooter>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setIsDialogOpen(false)}
                  disabled={isPending}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isPending || spacesApi.action.isLoading}>
                  {isPending || spacesApi.action.isLoading ? "Saving..." : "Create space"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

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
