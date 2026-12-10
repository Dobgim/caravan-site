import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { sendEmail } from "../lib/sendEmail";
import { submit as saveSubmission } from "../lib/store";
import { uid } from "../lib/types";
import { useSettings } from "../context/DataContext";
import Icon from "./Icon";

type Field = { name: string; label: string; type?: string; required?: boolean; options?: string[]; wide?: boolean; textarea?: boolean };

export default function EnquiryForm({ kind, subject, fields, button }: { kind: "Contact" | "Valuation" | "Review"; subject: string; fields: Field[]; button: string }) {
  const settings = useSettings();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "fallback">("idle");
  const [mailto, setMailto] = useState("");

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setState("sending");
    const name = data["Full name"] || data["Name"] || "";
    // 1) save to the admin dashboard, 2) email the team - success if either works
    let saved = false;
    try {
      if (kind === "Review") {
        await saveSubmission("reviews", { id: uid(), name, town: data["Town"] || "", rating: Number(data["Rating"]) || 5, text: data["Review"] || "", approved: false });
      } else {
        await saveSubmission("enquiries", { id: uid(), type: kind, name, email: data["Email"] || "", phone: data["Phone"] || "", data, status: "new" });
      }
      saved = true;
    } catch (err) {
      console.error(err);
    }
    const r = await sendEmail(settings.orderEmail, subject, data, data["Email"]);
    if (r.ok || saved) setState("sent");
    else {
      setMailto(r.mailto);
      setState("fallback");
    }
  };

  return (
    <AnimatePresence mode="wait">
      {state === "sent" || state === "fallback" ? (
        <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-10 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brass/20 text-brass-2"><Icon name={state === "sent" ? "check" : "mail"} className="h-8 w-8" /></span>
          <h3 className="mt-5 text-3xl font-semibold text-forest">{state === "sent" ? "Thank you" : "One last step"}</h3>
          <p className="mt-2 text-muted">{state === "sent" ? (kind === "Review" ? "Your review will appear once approved." : "We will be in touch shortly.") : "Please send your details from your own email app."}</p>
          {state === "fallback" && <a href={mailto} className="btn-brass mt-6">Open Email App</a>}
        </motion.div>
      ) : (
        <motion.form key="form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2" exit={{ opacity: 0 }}>
          {fields.map((f) => (
            <label key={f.name} className={f.wide || f.textarea ? "sm:col-span-2" : ""}>
              <span className="label">{f.label}{f.required && " *"}</span>
              {f.options ? (
                <select name={f.name} required={f.required} className="field" defaultValue="">
                  <option value="" disabled>Select</option>
                  {f.options.map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : f.textarea ? (
                <textarea name={f.name} required={f.required} rows={4} className="field resize-none" />
              ) : (
                <input name={f.name} type={f.type ?? "text"} required={f.required} className="field" />
              )}
            </label>
          ))}
          <button disabled={state === "sending"} className="btn-brass py-4 sm:col-span-2">{state === "sending" ? "Sending..." : button}</button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
