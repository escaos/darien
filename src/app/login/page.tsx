/* eslint-disable react/no-unescaped-entities */
"use client";

import { loginAction } from "@/feature/auth/auth.actions";
import { useI18n } from "@/shared/context/i18n";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, useTransition } from "react";

const LoginInner = () => {
  const { t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState<string | undefined>(undefined);
  const [isPending, startTransition] = useTransition();

  const redirectTo = searchParams.get("redirect") ?? "/dashboard";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage(undefined);
    startTransition(async () => {
      const result = await loginAction(form);
      if (!result.ok) {
        setMessage(t(result.messageId ?? result.message));
        return;
      }
      router.push(redirectTo);
    });
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{t("pages.login.title")}</CardTitle>
          <CardDescription>{t("pages.login.description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="login-email">{t("pages.login.email")}</Label>
              <Input
                id="login-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="login-password">{t("pages.login.password")}</Label>
              <Input
                id="login-password"
                type="password"
                value={form.password}
                onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                required
              />
            </div>
            <Button className="w-full" type="submit" disabled={isPending}>
              {t("pages.login.submit")}
            </Button>
            <Button
              variant="ghost"
              className="w-full"
              type="button"
              onClick={() => router.push("/signup")}
              disabled={isPending}
            >
              {t("pages.login.signup")}
            </Button>
            {message ? <div className="alert">{message}</div> : null}
          </form>
        </CardContent>
      </Card>
    </main>
  );
};

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginInner />
    </Suspense>
  );
}
