"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck } from "lucide-react";
import { FormField } from "@/components/auth/FormField";
import { Field, describedBy } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { API_URL } from "@/lib/api";
import { CONTACT_TOPICS, contactSchema, type ContactTopic, type ContactValues } from "@/lib/contact-validation";

const PLACEHOLDERS: Record<ContactTopic, string> = {
  general: "How can we help?",
  booking: "Tell us your booking reference or package name, and what you need.",
  partner: "Your business name, the area you cover, and the kind of events you cater.",
  feedback: "What worked well, and what should we improve?",
};

export function ContactForm({ initialTopic }: { initialTopic: ContactTopic }) {
  const [sent, setSent] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", phone: "", topic: initialTopic, message: "" },
  });

  const onSubmit = async (values: ContactValues) => {
    setServerError(null);
    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) throw new Error(body?.message ?? "Your message couldn't be sent. Please try again.");
      setSent(values.name.split(" ")[0]);
      reset({ name: "", email: "", phone: "", topic: initialTopic, message: "" });
    } catch (err) {
      setServerError(err instanceof TypeError ? "Can't reach CaterPro. Check your connection and try again." : (err as Error).message);
    }
  };

  if (sent) {
    return (
      <div role="status" className="rounded-xl border bg-white p-8 text-center">
        <CircleCheck className="mx-auto size-10 text-leaf" aria-hidden="true" />
        <h2 className="mt-4 text-2xl text-leaf">Thanks, {sent}. Your message is with us.</h2>
        <p className="mt-2 text-ink/70">We reply by email within one working day.</p>
        <Button variant="outline" className="mt-6 h-10 px-4" onClick={() => setSent(null)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5 rounded-xl border bg-white p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="contact-name" label="Your name" autoComplete="name" error={errors.name?.message} {...register("name")} />
        <FormField id="contact-email" label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="contact-phone" label="Phone (optional)" type="tel" autoComplete="tel" placeholder="+880 1XXX-XXXXXX" error={errors.phone?.message} {...register("phone")} />
        <Controller
          control={control}
          name="topic"
          render={({ field }) => (
            <Field id="contact-topic" label="What's it about?" error={errors.topic?.message}>
              <Select items={CONTACT_TOPICS.map((t) => ({ value: t.value, label: t.label }))} value={field.value} onValueChange={(v) => field.onChange(v)}>
                <SelectTrigger id="contact-topic" size="lg" className="w-full bg-white" aria-invalid={Boolean(errors.topic)}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONTACT_TOPICS.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          )}
        />
      </div>
      <Controller
        control={control}
        name="topic"
        render={({ field: { value: topic } }) => (
          <Field id="contact-message" label="Message" error={errors.message?.message}>
            <Textarea
              id="contact-message"
              rows={6}
              className="min-h-36 bg-white"
              placeholder={PLACEHOLDERS[topic]}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={describedBy("contact-message", errors.message?.message)}
              {...register("message")}
            />
          </Field>
        )}
      />
      {serverError && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {serverError}
        </p>
      )}
      <Button type="submit" className="h-11 w-full px-6 sm:w-auto" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
