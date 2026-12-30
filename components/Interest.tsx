"use client";
import { useRef, useState, type FormEvent } from "react";
import { site } from "@/content/site";

type Status = "idle" | "sending" | "sent" | "mailapp" | "failed" | "contact";
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isPhone = (v: string) => /^[+()\d\s.-]+$/.test(v) && v.replace(/\D/g, "").length >= 7;

/** "I'm interested" form. With a Web3Forms key it emails Gourav directly; without one it opens the visitor's mail app. */
export default function Interest() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<Status>("idle");

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const name = get("name"), contact = get("contact"), message = get("message");
    if (!isEmail(contact) && !isPhone(contact)) {
      setStatus("contact");
      form.querySelector<HTMLInputElement>("[name=contact]")?.focus();
      return;
    }
    const subject = `Portfolio: ${name} is interested`;
    if (!site.formKey) {
      const body = `${message}\n\n${name}\n${contact}`;
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setStatus("mailapp");
      return;
    }
    setStatus("sending");
    try {
      // Plain form data, not JSON: JSON triggers a CORS preflight, which Web3Forms rejects.
      data.set("access_key", site.formKey);
      data.set("subject", subject);
      data.set("from_name", "Portfolio");
      if (isEmail(contact)) data.set("email", contact); // lets you simply press Reply
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: data,
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok || !(await res.json()).success) throw new Error("rejected");
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("failed"); // The typed message stays in the form.
    }
  }

  return (
    <>
      <button type="button" className="begin" onClick={() => { setStatus("idle"); dialog.current?.showModal(); }}>
        I&rsquo;m interested, let&rsquo;s talk
      </button>
      <dialog ref={dialog} className="interest" aria-labelledby="interest-title">
        <h2 id="interest-title">{status === "sent" ? "Message sent" : "Send me a message"}</h2>
        {status === "sent" ? (
          <p role="status">Thank you. I&rsquo;ll reply using the contact details you gave.</p>
        ) : (
          <form onSubmit={send}>
            <label>Your name<input name="name" required maxLength={100} autoComplete="name" /></label>
            <label>
              Email or phone number
              <input name="contact" required maxLength={150} autoComplete="email" aria-invalid={status === "contact"} aria-describedby="interest-status" />
            </label>
            <label>Message<textarea name="message" required rows={4} maxLength={3000} placeholder="An opening, an interview, a project…" /></label>
            <input type="checkbox" name="botcheck" tabIndex={-1} aria-hidden="true" hidden />
            <p id="interest-status" role="status">
              {status === "contact" && "Enter a full email address or phone number so I can reply."}
              {status === "mailapp" && "Your email app should open with this message ready to send."}
              {status === "failed" && <>The message didn&rsquo;t send. Try again, or email <a href={`mailto:${site.email}`}>{site.email}</a>.</>}
            </p>
            <button type="submit" className="begin" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send message"}</button>
          </form>
        )}
        <button type="button" className="close" onClick={() => dialog.current?.close()}>Close</button>
      </dialog>
    </>
  );
}
