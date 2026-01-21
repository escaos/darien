import type { useReservations } from "@/reservations";
import { ErrorBanner } from "@/shared/common";
import type { TFunction } from "@/shared/types";
import {
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from "@/shared/ui";
import { emailRegex } from "@/shared/utils";
import type { ReservationPayload, Space } from "@/types";
import { useMemo, useState } from "react";

type Props = {
  t: TFunction;
  spaces: Space[];
  onCreate: (payload: ReservationPayload) => Promise<void>;
  action: ReturnType<typeof useReservations>["action"];
};

export const ReservationFormSection = ({ t, spaces, onCreate, action }: Props) => {
  const now = useMemo(() => new Date(), []);
  const initialStart = useMemo(() => {
    const d = new Date(now);
    d.setMinutes(d.getMinutes() + 30);
    return d.toISOString().slice(0, 16);
  }, [now]);
  const initialEnd = useMemo(() => {
    const d = new Date(now);
    d.setHours(d.getHours() + 1);
    return d.toISOString().slice(0, 16);
  }, [now]);

  const [form, setForm] = useState<ReservationPayload>({
    spaceId: "",
    userName: "",
    userEmail: "",
    startTime: initialStart,
    endTime: initialEnd,
    notes: "",
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | undefined>(undefined);

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!form.spaceId) errors.spaceId = t("form.validation.space");
    if (!form.userName.trim()) errors.userName = t("form.validation.user");
    if (!emailRegex.test(form.userEmail)) errors.userEmail = t("form.validation.email");
    if (new Date(form.endTime) <= new Date(form.startTime))
      errors.time = t("form.validation.dates");
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(undefined);
    if (!validateForm()) return;
    try {
      await onCreate(form);
      setFeedback(t("feedback.success"));
      setForm((prev) => ({
        ...prev,
        userName: "",
        userEmail: "",
        notes: "",
      }));
    } catch {
      setFeedback(action.error?.message ?? t("feedback.error"));
    }
  };

  return (
    <section className="section card">
      <div className="section-header">
        <div className="stack">
          <div className="section-title">{t("form.title")}</div>
          <p className="section-subtitle">{t("form.space")} + API Key + validación básica.</p>
        </div>
      </div>

      {feedback ? <div className="alert">{feedback}</div> : null}
      {action.error ? <ErrorBanner message={action.error.message} translate={t} /> : null}

      <form onSubmit={handleCreate} className="stack">
        <div className="form-grid">
          <div className="input-group">
            <label htmlFor="space">{t("form.space")}</label>
            <Select
              value={form.spaceId}
              onValueChange={(value: string) => setForm((prev) => ({ ...prev, spaceId: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("form.space")} />
              </SelectTrigger>
              <SelectContent>
                {spaces.map((space) => (
                  <SelectItem key={space.id} value={space.id}>
                    {space.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {formErrors.spaceId ? <small className="muted">{formErrors.spaceId}</small> : null}
          </div>

          <div className="input-group">
            <label htmlFor="user">{t("form.user")}</label>
            <Input
              id="user"
              value={form.userName}
              onChange={(e) => setForm((prev) => ({ ...prev, userName: e.target.value }))}
              placeholder="Jane Doe"
              required
            />
            {formErrors.userName ? <small className="muted">{formErrors.userName}</small> : null}
          </div>

          <div className="input-group">
            <label htmlFor="email">{t("form.email")}</label>
            <Input
              id="email"
              type="email"
              value={form.userEmail}
              onChange={(e) => setForm((prev) => ({ ...prev, userEmail: e.target.value }))}
              placeholder="correo@empresa.com"
              required
            />
            {formErrors.userEmail ? <small className="muted">{formErrors.userEmail}</small> : null}
          </div>

          <div className="input-group">
            <label htmlFor="start">{t("form.start")}</label>
            <Input
              id="start"
              type="datetime-local"
              value={form.startTime}
              onChange={(e) => setForm((prev) => ({ ...prev, startTime: e.target.value }))}
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="end">{t("form.end")}</label>
            <Input
              id="end"
              type="datetime-local"
              value={form.endTime}
              onChange={(e) => setForm((prev) => ({ ...prev, endTime: e.target.value }))}
              required
            />
            {formErrors.time ? <small className="muted">{formErrors.time}</small> : null}
          </div>
        </div>

        <div className="input-group">
          <label htmlFor="notes">{t("form.notes")}</label>
          <Textarea
            id="notes"
            value={form.notes}
            onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
          />
        </div>

        <Button type="submit" disabled={action.isLoading}>
          {action.isLoading ? "..." : t("form.submit")}
        </Button>
      </form>
    </section>
  );
};
