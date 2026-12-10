import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { formatGBP } from "../config";
import { useSettings } from "../context/DataContext";
import { useCart } from "../context/CartContext";
import { makeRef } from "../lib/sendEmail";
import { submit } from "../lib/store";
import { uid } from "../lib/types";
import BgShell from "../components/BgShell";
import Icon from "../components/Icon";
import { paymentMethods, type PaymentId } from "../components/PaymentLogo";
import { WhatsAppLogo, waLink } from "../components/WhatsApp";

type Details = { name: string; email: string; phone: string; postcode: string; fulfilment: string; notes: string };
const steps = ["Your Details", "Payment Method", "Place Order"];

export default function Checkout() {
  const SITE = useSettings();
  const { items, total, clear, ready } = useCart();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [d, setD] = useState<Details>({ name: "", email: "", phone: "", postcode: "", fulfilment: "Collect from forecourt", notes: "" });
  const [pay, setPay] = useState<PaymentId | "">("");
  const [agree, setAgree] = useState(false);
  const [sending, setSending] = useState(false);
  const [ref] = useState(() => makeRef("ACU"));

  if (!ready) return <BgShell image="/images/sennen.jpg"><div className="flex min-h-[70vh] items-center justify-center"><span className="h-10 w-10 animate-spin rounded-full border-4 border-brass border-t-transparent" /></div></BgShell>;
  if (items.length === 0) return <Navigate to="/basket" replace />;

  const method = paymentMethods.find((p) => p.id === pay);
  const up = (k: keyof Details) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setD({ ...d, [k]: e.target.value });

  /** The order as a ready-to-send WhatsApp message. */
  const message = () =>
    [
      `*New order ${ref}*`,
      "",
      ...items.map((c) => `- ${c.name} (${c.year}) ${formatGBP(c.price)}\n  ${window.location.origin}/caravans-for-sale/${c.slug}`),
      `*Total: ${formatGBP(total)}*`,
      "",
      `Name: ${d.name}`,
      `Phone: ${d.phone}`,
      `Email: ${d.email}`,
      d.postcode ? `Postcode: ${d.postcode.toUpperCase()}` : null,
      `Collection / delivery: ${d.fulfilment}`,
      `Payment method: ${method?.label ?? ""}`,
      d.notes ? `Notes: ${d.notes}` : null,
    ]
      .filter((l) => l !== null)
      .join("\n");

  const placeOrder = async () => {
    const url = waLink(SITE.whatsapp, message());
    // On a computer open WhatsApp in a new tab (opened now, inside the tap, so it is not blocked);
    // on a phone switch straight to the WhatsApp app.
    const phone = window.matchMedia("(pointer: coarse)").matches;
    const tab = phone ? null : window.open("about:blank", "_blank");
    setSending(true);
    // save to the admin dashboard, but never hold the customer up for more than 5 seconds
    const save = submit("orders", {
      id: uid(), ref, name: d.name, email: d.email, phone: d.phone, postcode: d.postcode.toUpperCase(), fulfilment: d.fulfilment,
      payment: method?.label ?? "", items: items.map((c) => ({ id: c.id, name: c.name, year: c.year, price: c.price })),
      total, notes: d.notes, status: "new",
    }).catch((err) => console.error(err));
    await Promise.race([save, new Promise((r) => setTimeout(r, 5000))]);

    const order = { ref, name: d.name, email: d.email, method: method?.label ?? "", total, items: items.map((c) => c.name), whatsappUrl: url };
    clear();
    nav("/order-confirmed", { state: order, replace: true });
    if (tab) tab.location.href = url;
    else setTimeout(() => (window.location.href = url), 300);
  };

  return (
    <BgShell image="/images/sennen.jpg">
      <div className="mx-auto max-w-6xl px-5 pt-16 pb-24">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10 text-white">
          <p className="eyebrow">Secure checkout</p>
          <h1 className="mt-2 text-5xl font-semibold">Checkout</h1>
        </motion.div>

        <ol className="mb-10 grid grid-cols-3 gap-3">
          {steps.map((s, n) => (
            <li key={s} className="text-white">
              <div className="h-1.5 overflow-hidden rounded-full bg-white/20">
                <motion.div className="h-full bg-brass" initial={false} animate={{ width: n <= step ? "100%" : "0%" }} transition={{ duration: 0.6 }} />
              </div>
              <p className={`mt-3 text-xs font-semibold uppercase tracking-wider sm:text-sm ${n <= step ? "text-brass" : "text-white/50"}`}>
                <span className="hidden sm:inline">{n + 1}. </span>{s}
              </p>
            </li>
          ))}
        </ol>

        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div className="glass overflow-hidden rounded-[2rem] p-6 md:p-10">
            <AnimatePresence mode="wait">
              {step === 0 && (
                <motion.form key="s0" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.4 }} onSubmit={(e) => { e.preventDefault(); setStep(1); }} className="grid gap-5 sm:grid-cols-2">
                  <h2 className="text-3xl font-semibold text-forest sm:col-span-2">Your details</h2>
                  <label className="sm:col-span-2"><span className="label">Full name *</span><input required autoComplete="name" value={d.name} onChange={up("name")} className="field" /></label>
                  <label><span className="label">Email address *</span><input required type="email" autoComplete="email" value={d.email} onChange={up("email")} className="field" /></label>
                  <label><span className="label">Phone number *</span><input required type="tel" autoComplete="tel" pattern="[0-9 +()-]{10,}" title="Please enter a valid UK phone number" value={d.phone} onChange={up("phone")} className="field" /></label>
                  <label><span className="label">Postcode</span><input autoComplete="postal-code" value={d.postcode} onChange={up("postcode")} className="field uppercase" /></label>
                  <label><span className="label">Collection or delivery</span>
                    <select value={d.fulfilment} onChange={up("fulfilment")} className="field"><option>Collect from forecourt</option><option>Delivery (quote required)</option></select>
                  </label>
                  <label className="sm:col-span-2"><span className="label">Notes</span><textarea rows={3} value={d.notes} onChange={up("notes")} className="field resize-none" placeholder="Part exchange, preferred viewing time..." /></label>
                  <button className="btn-brass py-4 sm:col-span-2">Continue to Payment <Icon name="arrow" className="h-4 w-4" /></button>
                </motion.form>
              )}

              {step === 1 && (
                <motion.div key="s1" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.4 }}>
                  <h2 className="text-3xl font-semibold text-forest">Payment method</h2>
                  <p className="mt-2 text-sm text-muted">Choose how you would like to pay. Our team will send secure payment details once your order is confirmed.</p>
                  <div role="radiogroup" className="mt-6 grid gap-3 sm:grid-cols-2">
                    {paymentMethods.map((p) => {
                      const on = pay === p.id;
                      return (
                        <button key={p.id} type="button" role="radio" aria-checked={on} onClick={() => setPay(p.id)} className={`relative flex items-center gap-4 rounded-2xl border-2 bg-white p-4 text-left transition ${on ? "border-brass shadow-lg shadow-brass/20" : "border-transparent ring-1 ring-forest/10 hover:ring-forest/30"}`}>
                          <span className="flex h-12 w-20 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-cream px-2">
                            {p.logos.map((l) => <img key={l} src={l} alt="" className="max-h-7 max-w-[32px] object-contain" />)}
                          </span>
                          <span className="min-w-0"><span className="block font-semibold text-forest">{p.label}</span><span className="block text-xs text-muted">{p.note}</span></span>
                          <span className={`absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full border-2 ${on ? "border-brass bg-brass text-pine" : "border-forest/20"}`}>{on && <Icon name="check" className="h-3 w-3" />}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-8 flex gap-3">
                    <button onClick={() => setStep(0)} className="btn-outline"><Icon name="back" className="h-4 w-4" /> Back</button>
                    <button disabled={!pay} onClick={() => setStep(2)} className="btn-brass flex-1 py-4">Review Order <Icon name="arrow" className="h-4 w-4" /></button>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div key="s2" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.4 }}>
                  <h2 className="text-3xl font-semibold text-forest">Review and place order</h2>
                  <dl className="mt-6 grid gap-4 rounded-2xl bg-cream p-6 text-sm sm:grid-cols-2">
                    {[["Name", d.name], ["Email", d.email], ["Phone", d.phone], ["Postcode", d.postcode.toUpperCase() || "-"], ["Fulfilment", d.fulfilment], ["Payment", method?.label ?? ""]].map(([k, v]) => (
                      <div key={k}><dt className="text-xs uppercase tracking-wider text-muted">{k}</dt><dd className="font-semibold text-forest">{v}</dd></div>
                    ))}
                  </dl>
                  <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#25D366]/40 bg-[#25D366]/10 p-4 text-sm text-ink">
                    <WhatsAppLogo className="h-5 w-5 shrink-0 text-[#1a9e4b]" />
                    <span>Placing your order opens WhatsApp with your order already written. Just press <strong>send</strong> and our team will reply to confirm and arrange payment. You are welcome to view the caravan before paying.</span>
                  </div>
                  <label className="mt-5 flex items-start gap-3 text-sm">
                    <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#c8963e]" />
                    <span>I agree that {SITE.name} may contact me about this order.</span>
                  </label>

                  <div className="mt-8 flex gap-3">
                    <button onClick={() => setStep(1)} className="btn-outline"><Icon name="back" className="h-4 w-4" /> Back</button>
                    <button disabled={!agree || sending} onClick={placeOrder} className="btn flex-1 bg-[#25D366] py-4 text-base text-white shadow-lg shadow-[#25D366]/30 hover:bg-[#1ebe5b]">
                      {sending ? "Opening WhatsApp..." : <><WhatsAppLogo className="h-5 w-5" /> Place Order</>}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <aside className="glass self-start rounded-[2rem] p-8">
            <h2 className="text-2xl font-semibold text-forest">Your order</h2>
            <p className="mt-1 text-xs text-muted">Ref {ref}</p>
            <div className="mt-5 space-y-4">
              {items.map((c) => (
                <div key={c.id} className="flex gap-3">
                  <img src={c.images[0]} alt="" className="h-14 w-18 rounded-lg object-cover" style={{ objectPosition: c.focus }} />
                  <div className="flex-1 text-sm"><p className="font-semibold text-forest">{c.name}</p><p className="text-muted">{c.year}</p></div>
                  <span className="text-sm font-semibold">{formatGBP(c.price)}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 flex justify-between border-t border-forest/10 pt-5 text-xl"><span className="font-semibold">Total</span><span className="font-display font-semibold">{formatGBP(total)}</span></div>
            {method && (
              <div className="mt-5 flex items-center gap-3 rounded-2xl bg-cream p-3 text-sm">
                {method.logos.map((l) => <img key={l} src={l} alt="" className="h-6" />)} <span className="font-semibold">{method.label}</span>
              </div>
            )}
            <Link to="/basket" className="mt-5 inline-flex items-center gap-1.5 text-sm text-muted hover:text-forest"><Icon name="back" className="h-4 w-4" /> Edit basket</Link>
          </aside>
        </div>
      </div>
    </BgShell>
  );
}
