"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ArrowUp, MessageCircleQuestion, RotateCcw, Users, X } from "lucide-react";
import { RemoteImage } from "@/components/shared/RemoteImage";
import { Button } from "@/components/ui/button";
import { API_URL } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ChatMessage, SuggestedPackage } from "@/types/assistant";
import { MessageText } from "./MessageText";

const STORAGE_KEY = "caterpro-assistant";
const MAX_LENGTH = 1000;
const STARTERS = [
  "I'm organising a birthday party for 80 guests. My budget is ৳40,000. What do you suggest?",
  "Which wedding packages include biryani?",
  "Can you suggest a vegetarian menu for 50 guests?",
  "How do booking and payment work?",
];

const newId = () => Math.random().toString(36).slice(2);

function loadSaved(): ChatMessage[] {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.slice(-30) : [];
  } catch {
    return [];
  }
}

async function ask(messages: ChatMessage[]) {
  const res = await fetch(`${API_URL}/api/assistant/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: messages.map(({ role, text }) => ({ role, text })) }),
  }).catch(() => {
    throw new Error("Can't reach CaterPro. Check your connection and try again.");
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.message ?? "The assistant couldn't answer right now. Please try again.");
  return body.data as { text: string; packages: SuggestedPackage[] };
}

function PackageCard({ p }: { p: SuggestedPackage }) {
  return (
    <Link
      href={`/packages/${p._id}`}
      className="flex gap-3 rounded-lg border bg-white p-2.5 transition-colors hover:border-leaf/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <div className="relative size-14 shrink-0 overflow-hidden rounded-md bg-mist">
        {p.image && <RemoteImage src={p.image} alt="" fill sizes="56px" className="object-cover" />}
      </div>
      <div className="min-w-0 text-sm">
        <p className="truncate font-semibold text-ink">{p.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {p.caterer}
          {p.category ? `, ${p.category}` : ""}
        </p>
        <p className="mt-0.5 text-ink/85">
          {formatBDT(p.pricePerPerson)} per guest
          {p.totalForGuests !== null && p.guests !== null && (
            <span className="text-muted-foreground">
              , {formatBDT(p.totalForGuests)} for {p.guests} guests
            </span>
          )}
        </p>
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <Users className="size-3" aria-hidden="true" /> From {p.minGuests} guests
        </p>
      </div>
    </Link>
  );
}

// CaterPro Assistant: a chat panel that recommends real packages through the server (Gemini + package data).
export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[] | null>(null);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);

  const chat = useMutation({ mutationFn: ask });
  const list = messages ?? [];

  const save = (next: ChatMessage[]) => {
    setMessages(next);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage full or blocked: the chat still works for this page.
    }
  };

  const send = (history: ChatMessage[]) => {
    chat.mutate(history, {
      onSuccess: (data) => save([...history, { id: newId(), role: "assistant", text: data.text, packages: data.packages }]),
    });
  };

  const submit = (text: string) => {
    const clean = text.trim();
    if (!clean || chat.isPending) return;
    const history = [...list, { id: newId(), role: "user" as const, text: clean.slice(0, MAX_LENGTH) }];
    save(history);
    setDraft("");
    send(history);
  };

  const openPanel = () => {
    if (messages === null) setMessages(loadSaved());
    setOpen(true);
  };
  const closePanel = () => {
    setOpen(false);
    launcherRef.current?.focus();
  };

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, chat.isPending, chat.isError, open]);

  return (
    <>
      {!open && (
        <button
          ref={launcherRef}
          type="button"
          onClick={openPanel}
          className="fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-full bg-leaf py-3 pr-5 pl-4 text-sm font-medium text-white shadow-lg shadow-leaf-deep/20 transition-colors hover:bg-leaf-deep focus-visible:ring-3 focus-visible:ring-brass/60 focus-visible:outline-none sm:right-6 sm:bottom-6"
        >
          <MessageCircleQuestion className="size-5" aria-hidden="true" />
          Ask CaterPro Assistant
        </button>
      )}

      {open && (
        <section
          aria-label="CaterPro Assistant"
          onKeyDown={(e) => e.key === "Escape" && closePanel()}
          className="fixed inset-x-2 bottom-2 z-50 flex h-[min(42rem,calc(100dvh-1rem))] flex-col overflow-hidden rounded-2xl border bg-rice shadow-2xl shadow-ink/20 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[26rem]"
        >
          <header className="flex items-start justify-between gap-3 bg-leaf px-4 py-3 text-white">
            <div>
              <h2 className="font-heading text-lg leading-tight">CaterPro Assistant</h2>
              <p className="text-xs text-white/80">Finds packages from what caterers offer today</p>
            </div>
            <div className="flex items-center gap-1">
              {list.length > 0 && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white hover:bg-white/10 hover:text-white"
                  aria-label="Start a new conversation"
                  title="Start a new conversation"
                  disabled={chat.isPending}
                  onClick={() => {
                    chat.reset();
                    save([]);
                    inputRef.current?.focus();
                  }}
                >
                  <RotateCcw />
                </Button>
              )}
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 hover:text-white" aria-label="Close the assistant" onClick={closePanel}>
                <X />
              </Button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-4" role="log" aria-live="polite" aria-relevant="additions">
            {list.length === 0 && (
              <div className="space-y-3 text-sm">
                <p className="text-ink/85">
                  Tell me about your event: the occasion, how many guests, your budget and the food you like. I&apos;ll suggest packages you can book on CaterPro.
                </p>
                <div className="flex flex-col items-start gap-2">
                  {STARTERS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => submit(s)}
                      className="rounded-xl border border-leaf/25 bg-white px-3 py-2 text-left text-ink/85 transition-colors hover:border-leaf/60 hover:bg-mist/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <ol className="space-y-4">
              {list.map((m) => (
                <li key={m.id} className={cn("flex flex-col", m.role === "user" ? "items-end" : "items-start")}>
                  <span className="sr-only">{m.role === "user" ? "You said:" : "Assistant said:"}</span>
                  <div
                    className={cn(
                      "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                      m.role === "user" ? "rounded-br-md bg-leaf text-white" : "rounded-bl-md border bg-white text-ink/90"
                    )}
                  >
                    {m.role === "user" ? <p className="whitespace-pre-wrap">{m.text}</p> : <MessageText text={m.text} />}
                  </div>
                  {m.packages && m.packages.length > 0 && (
                    <div className="mt-2 w-[88%] space-y-2" aria-label="Suggested packages">
                      {m.packages.map((p) => (
                        <PackageCard key={p._id} p={p} />
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ol>

            {chat.isPending && (
              <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground" role="status">
                <span className="flex gap-1" aria-hidden="true">
                  {[0, 150, 300].map((d) => (
                    <span key={d} className="size-1.5 animate-bounce rounded-full bg-leaf/70 motion-reduce:animate-none" style={{ animationDelay: `${d}ms` }} />
                  ))}
                </span>
                Checking packages…
              </div>
            )}

            {chat.isError && (
              <div role="alert" className="mt-4 rounded-xl border border-pomegranate/30 bg-pomegranate/5 p-3 text-sm text-ink">
                <p>{chat.error.message}</p>
                <Button variant="outline" size="sm" className="mt-2 h-8" onClick={() => send(list)}>
                  <RotateCcw /> Try again
                </Button>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            className="border-t bg-white p-3"
            onSubmit={(e) => {
              e.preventDefault();
              submit(draft);
            }}
          >
            <div className="flex items-end gap-2">
              <label htmlFor="assistant-input" className="sr-only">
                Message CaterPro Assistant
              </label>
              <textarea
                id="assistant-input"
                ref={inputRef}
                rows={1}
                value={draft}
                maxLength={MAX_LENGTH}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    submit(draft);
                  }
                }}
                placeholder="Describe your event…"
                className="field-sizing-content max-h-32 min-h-10 flex-1 resize-none rounded-xl border bg-rice px-3 py-2 text-sm focus-visible:border-leaf focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
              />
              <Button type="submit" size="icon" className="size-10 rounded-xl" disabled={!draft.trim() || chat.isPending} aria-label="Send message">
                <ArrowUp />
              </Button>
            </div>
            <p className="mt-1.5 text-[0.7rem] text-muted-foreground">
              Suggestions use live package data. Check the package page before you book.
            </p>
          </form>
        </section>
      )}
    </>
  );
}
