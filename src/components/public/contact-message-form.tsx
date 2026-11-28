"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Copy } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { LoadingIcon } from "@/components/ui/loading-icon";

const messageSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(100),
  email: z.email("Enter a valid email address").max(255),
  subject: z.string().trim().min(3, "Enter a subject").max(120),
  message: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters about your request")
    .max(2000),
});

type MessageValues = z.infer<typeof messageSchema>;
type CopyStatus = "idle" | "copying" | "copied" | "error";

const fieldClass =
  "mt-2 w-full rounded-xl border border-[#d9e6df] bg-white px-4 py-3 text-sm text-[#17303b] outline-none focus:border-[#147f73] focus:ring-2 focus:ring-[#147f73]/15";

export function ContactMessageForm() {
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const form = useForm<MessageValues>({
    resolver: zodResolver(messageSchema),
    defaultValues: { fullName: "", email: "", subject: "", message: "" },
  });

  async function copyMessage(values: MessageValues) {
    setCopyStatus("copying");
    const text = `From: ${values.fullName}\nEmail: ${values.email}\nSubject: ${values.subject}\n\n${values.message}`;
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard unavailable");
      }
      await navigator.clipboard.writeText(text);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  }

  return (
    <form
      onSubmit={form.handleSubmit(copyMessage)}
      onChange={() => {
        if (copyStatus !== "idle") setCopyStatus("idle");
      }}
      noValidate
      className="rounded-[20px] border border-[#dce9e3] bg-white p-6 sm:p-8"
    >
      <h2
        id="contact-form-heading"
        className="text-2xl font-bold tracking-[-0.035em]"
      >
        Prepare a message
      </h2>
      <p className="mt-3 text-sm leading-6 text-[#647980]">
        Fill in your details to copy a complete request. Message delivery is not
        available through Gridline yet.
      </p>
      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="text-sm font-semibold">
            Full name
          </label>
          <input
            id="contact-name"
            type="text"
            autoComplete="name"
            maxLength={100}
            aria-invalid={Boolean(form.formState.errors.fullName)}
            aria-describedby={
              form.formState.errors.fullName ? "contact-name-error" : undefined
            }
            className={fieldClass}
            placeholder="Your full name"
            {...form.register("fullName")}
          />
          {form.formState.errors.fullName && (
            <p
              id="contact-name-error"
              role="alert"
              className="mt-2 text-xs text-red-700"
            >
              {form.formState.errors.fullName.message}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="contact-email" className="text-sm font-semibold">
            Email address
          </label>
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            maxLength={255}
            aria-invalid={Boolean(form.formState.errors.email)}
            aria-describedby={
              form.formState.errors.email ? "contact-email-error" : undefined
            }
            className={fieldClass}
            placeholder="you@example.com"
            {...form.register("email")}
          />
          {form.formState.errors.email && (
            <p
              id="contact-email-error"
              role="alert"
              className="mt-2 text-xs text-red-700"
            >
              {form.formState.errors.email.message}
            </p>
          )}
        </div>
      </div>
      <div className="mt-5">
        <label htmlFor="contact-subject" className="text-sm font-semibold">
          Subject
        </label>
        <input
          id="contact-subject"
          type="text"
          maxLength={120}
          aria-invalid={Boolean(form.formState.errors.subject)}
          aria-describedby={
            form.formState.errors.subject ? "contact-subject-error" : undefined
          }
          className={fieldClass}
          placeholder="What is your request about?"
          {...form.register("subject")}
        />
        {form.formState.errors.subject && (
          <p
            id="contact-subject-error"
            role="alert"
            className="mt-2 text-xs text-red-700"
          >
            {form.formState.errors.subject.message}
          </p>
        )}
      </div>
      <div className="mt-5">
        <label htmlFor="contact-message" className="text-sm font-semibold">
          Message
        </label>
        <textarea
          id="contact-message"
          rows={6}
          maxLength={2000}
          aria-invalid={Boolean(form.formState.errors.message)}
          aria-describedby={
            form.formState.errors.message ? "contact-message-error" : undefined
          }
          className={fieldClass}
          placeholder="Describe your question or request"
          {...form.register("message")}
        />
        {form.formState.errors.message && (
          <p
            id="contact-message-error"
            role="alert"
            className="mt-2 text-xs text-red-700"
          >
            {form.formState.errors.message.message}
          </p>
        )}
      </div>
      <Button
        type="submit"
        disabled={copyStatus === "copying"}
        className="mt-7 h-12 rounded-xl bg-[#147f73] px-6 text-sm font-semibold text-white hover:bg-[#106c62]"
      >
        {copyStatus === "copying" ? (
          <LoadingIcon />
        ) : (
          <Copy className="size-4" aria-hidden="true" />
        )}
        {copyStatus === "copying" ? "Copying…" : "Copy message"}
      </Button>
      {copyStatus === "copied" && (
        <output className="mt-4 block text-sm text-[#147f73]">
          Message copied. It has not been sent to Gridline.
        </output>
      )}
      {copyStatus === "error" && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          Could not copy the message. Check clipboard permissions and try again.
        </p>
      )}
    </form>
  );
}
