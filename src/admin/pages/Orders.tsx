import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { formatGBP, telHref } from "../../config";
import * as store from "../../lib/store";
import type { Order, OrderStatus } from "../../lib/types";
import Icon from "../../components/Icon";
import { Empty, fmtDate, IconBtn, Loading, PageHead, Pill, Segmented, useConfirm, useToast } from "../ui";

const STATUSES: OrderStatus[] = ["new", "contacted", "paid", "completed", "cancelled"];

export function downloadCSV(name: string, rows: Record<string, string | number>[]) {
  if (!rows.length) return;
  const cols = Object.keys(rows[0]);
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function Orders() {
  const [rows, setRows] = useState<Order[] | null>(null);
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [open, setOpen] = useState<string | null>(null);
  const toast = useToast();
  const confirm = useConfirm();
  const load = () => store.list("orders").then(setRows).catch((e) => { toast(e.message, "err"); setRows([]); });
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const setStatus = async (o: Order, status: OrderStatus) => {
    try {
      await store.save("orders", { ...o, status });
      setRows((r) => r?.map((x) => (x.id === o.id ? { ...x, status } : x)) ?? null);
      toast(`Order ${o.ref} marked ${status}`);
    } catch (e) { toast((e as Error).message, "err"); }
  };
  const del = async (o: Order) => {
    if (!(await confirm(`Delete order ${o.ref}?`))) return;
    await store.remove("orders", o.id);
    toast("Order deleted");
    load();
  };

  if (!rows) return <Loading />;
  const shown = rows.filter((o) => filter === "all" || o.status === filter);
  return (
    <>
      <PageHead title="Orders" sub="Orders sent from the checkout" action={rows.length > 0 && (
        <button onClick={() => downloadCSV("orders.csv", rows.map((o) => ({ Ref: o.ref, Date: fmtDate(o.created_at), Name: o.name, Email: o.email, Phone: o.phone, Postcode: o.postcode, Caravans: o.items.map((i) => i.name).join("; "), Total: o.total, Payment: o.payment, Fulfilment: o.fulfilment, Status: o.status, Notes: o.notes })))} className="btn-outline"><Icon name="download" className="h-4 w-4" /> Export CSV</button>
      )} />
      <Segmented value={filter} onChange={setFilter} options={[{ v: "all", label: "All", count: rows.length }, ...STATUSES.map((s) => ({ v: s, label: s[0].toUpperCase() + s.slice(1), count: rows.filter((o) => o.status === s).length }))]} />
      {shown.length === 0 ? <Empty icon="bag" text="No orders here yet." /> : (
        <div className="space-y-3">
          {shown.map((o) => (
            <div key={o.id} className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-forest/5">
              <button onClick={() => setOpen(open === o.id ? null : o.id)} className="flex w-full items-center gap-3 p-4 text-left md:p-5">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${o.status === "new" ? "bg-brass" : "bg-transparent"}`} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-forest">{o.name} <span className="text-xs font-normal text-muted">{o.ref}</span></p>
                  <p className="truncate text-sm text-muted">{o.items.map((i) => i.name).join(", ")}</p>
                  <p className="text-xs text-muted">{fmtDate(o.created_at)}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatGBP(o.total)}</p>
                  <Pill v={o.status} />
                </div>
                <Icon name="chevron" className={`h-5 w-5 shrink-0 text-muted transition ${open === o.id ? "rotate-90" : ""}`} />
              </button>
              <AnimatePresence initial={false}>
                {open === o.id && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                    <div className="border-t border-forest/10 bg-cream/60 p-4 md:p-5">
                      <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                        {[["Email", o.email], ["Phone", o.phone], ["Postcode", o.postcode || "-"], ["Payment method", o.payment], ["Collection / delivery", o.fulfilment], ["Notes", o.notes || "-"]].map(([k, v]) => (
                          <div key={k}><dt className="text-xs uppercase tracking-wider text-muted">{k}</dt><dd className="break-words font-medium text-forest">{v}</dd></div>
                        ))}
                      </dl>
                      <ul className="mt-4 divide-y divide-forest/10 rounded-2xl bg-white px-4 text-sm">
                        {o.items.map((i) => <li key={i.id} className="flex justify-between py-2.5"><span>{i.name} ({i.year})</span><span className="font-semibold">{formatGBP(i.price)}</span></li>)}
                      </ul>
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <select value={o.status} onChange={(e) => setStatus(o, e.target.value as OrderStatus)} className="rounded-full border border-forest/15 bg-white px-4 py-2.5 text-sm font-semibold capitalize">{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
                        <a href={`tel:${telHref(o.phone)}`} className="btn-outline px-4"><Icon name="phone" className="h-4 w-4" /> Call</a>
                        <a href={`mailto:${o.email}?subject=${encodeURIComponent(`Your caravan order ${o.ref}`)}`} className="btn-outline px-4"><Icon name="mail" className="h-4 w-4" /> Email</a>
                        <a href={`https://wa.me/${telHref(o.phone).replace("+", "")}`} target="_blank" rel="noreferrer" className="btn-outline px-4"><Icon name="whatsapp" className="h-4 w-4" /> WhatsApp</a>
                        <span className="ml-auto"><IconBtn icon="trash" label="Delete order" danger onClick={() => del(o)} /></span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
