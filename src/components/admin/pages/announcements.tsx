"use client";

import { useEffect, useRef, useState } from "react";

import { AdminPage, Card, useConfirm } from "@/components/admin/ui";
import { Area, Input } from "@/components/dashboard/form-bits";
import { Button } from "@/components/dashboard/kit/button";
import { SendIcon } from "@/components/icons";
import { count } from "@/lib/analytics/format";
import {
  adminGetBulkMailProgress,
  adminSendBulkMail,
  call,
  type AdminGetBulkMailProgressResponses,
  type Failure,
} from "@/lib/api";

/*
 * Announcements: one email to everyone with a confirmed address. There's
 * no taking it back, so it always asks first. While it goes out, the page
 * shows how far it has got.
 */
type Progress = AdminGetBulkMailProgressResponses[200]["data"];

export function AnnouncementsPage() {
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [failed, setFailed] = useState<Failure | null>(null);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const [sent, setSent] = useState<{ batch: string; subject: string } | null>(
    null,
  );
  const [confirm, ask] = useConfirm();
  const ready = subject.trim().length >= 3 && content.trim().length > 0;

  const send = async () => {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    const r = await call(
      adminSendBulkMail({
        body: { subject: subject.trim(), content: content.trim() },
      }),
      "We couldn’t send it.",
    );
    sending.current = false;
    setBusy(false);
    if (!r.ok)
      return setFailed(
        // No answer, or a broken one: it may have gone out all the same.
        r.status === 0 || r.status >= 500
          ? {
              ...r,
              message:
                "We can’t tell if it was sent. Check Admin activity before you try again, so nobody gets it twice.",
            }
          : r,
      );
    setFailed(null);
    setSent({ batch: r.body.data.batch_id, subject: subject.trim() });
    setSubject("");
    setContent("");
  };

  return (
    <AdminPage
      title="Announcements"
      description="Send one email to everyone with a confirmed address, in every country."
    >
      {sent && <Sending key={sent.batch} {...sent} />}
      <Card title="New announcement">
        <form
          className="max-w-2xl space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!ready || busy) return;
            ask("Send this to everyone?", () => void send(), {
              body: `“${subject.trim()}” goes to every person with a confirmed email, in every country. It can't be stopped or taken back.`,
              yes: "Send to everyone",
            });
          }}
        >
          <Input
            label="Subject"
            value={subject}
            maxLength={255}
            onChange={(e) => setSubject(e.target.value)}
            error={failed?.fields.subject}
          />
          <Area
            label="Message"
            rows={10}
            value={content}
            maxLength={100_000}
            onChange={(e) => setContent(e.target.value)}
            error={failed?.fields.content}
            hint="Read it through once more before you send it."
          />
          {failed && (
            <p role="alert" className="text-[0.8125rem] text-primary">
              {failed.message}
            </p>
          )}
          <div className="flex justify-end">
            <Button type="submit" disabled={!ready || busy}>
              <SendIcon className="size-4" />
              {busy ? "Sending…" : "Send to everyone"}
            </Button>
          </div>
        </form>
      </Card>
      {confirm}
    </AdminPage>
  );
}

/** How far it has got, read again every few seconds until it's done. */
function Sending({ batch, subject }: { batch: string; subject: string }) {
  const [p, setP] = useState<Progress | null>(null);
  const [problem, setProblem] = useState("");
  const done = !!p && p.percentage >= 100;

  useEffect(() => {
    if (done) return;
    let live = true;
    let timer: ReturnType<typeof setTimeout>;
    const read = async () => {
      const r = await call(
        adminGetBulkMailProgress({ path: { batchId: batch } }),
        "We couldn’t check how far it has got.",
      );
      if (!live) return;
      setProblem(r.ok ? "" : r.message);
      if (r.ok) setP(r.body.data);
      timer = setTimeout(read, 5000);
    };
    void read();
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [batch, done]);

  return (
    <Card title={done ? "Sent" : "Sending now"}>
      <p className="truncate text-sm font-semibold text-foreground">
        {subject}
      </p>
      <div
        role="progressbar"
        aria-label="Sent so far"
        aria-valuenow={p?.percentage ?? 0}
        className="mt-3 h-2 overflow-hidden rounded-full bg-(--subtle)"
      >
        <div
          className="h-full rounded-full bg-(--chart-1) transition-[width] duration-500"
          style={{ width: `${p?.percentage ?? 0}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-muted">
        {p
          ? `${count(p.processed)} of ${count(p.total)} people${p.skipped ? `, ${count(p.skipped)} skipped` : ""}`
          : "Getting it ready…"}
        {problem && ` · ${problem}`}
      </p>
    </Card>
  );
}
