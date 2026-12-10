import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { telHref } from "../../config";
import * as store from "../../lib/store";
import type { Enquiry, EnquiryStatus } from "../../lib/types";
import Icon from "../../components/Icon";
import { Empty, fmtDate, IconBtn, Loading, PageHead, Pill, Segmented, useConfirm, useToast } from "../ui";
import { downloadCSV } from "./Orders";

export default function Enquiries() {
  const [rows, setRows] = useState<Enquiry[] | null>(null);
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<string | null>(null);
  const toast = useToast();
  const confirm = useConfirm();
  const load = () => store.list("enquiries").then(setRows).catch((e) => { toast(e.message, "err"); setRows([]); });
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const setStatus = async (q: Enquiry, status: EnquiryStatus) => {
    await store.save("enquiries", { ...q, status });
    setRows((r) => r?.map((x) => (x.id === q.id ? { ...x, status } : x)) ?? null);
  };
  const toggle = (q: Enquiry) => {
    setOpen(open === q.id ? null : q.id);
    if (q.status === "new") setStatus(q, "read").catch(() => {});
  };
  const del = async (q: Enquiry) => {
    if (!(await confirm("Delete this enquiry?"))) return;
    await store.remove("enquiries", q.id);
    toast("Enquiry deleted");
    load();
  };

  if (!rows) return <Loading />;
  const types = Array.from(new Set(rows.map((r) => r.type)));
  const shown = rows.filter((r) => filter === "all" || (filter === "new" ? r.status === "new" : r.type === filter));
  return (
    <>
      <PageHead title="Enquiries" sub="Contact messages and valuation requests" action={rows.length > 0 && (
        <button onClick={() => downloadCSV("enquiries.csv", rows.map((r) => ({ Date: fmtDate(r.created_at), Type: r.type, Name: r.name, Email: r.email, Phone: r.phone, Status: r.status, Details: Object.entries(r.data).map(([k, v]) => `${k}: ${v}`).join(" | ") })))} className="btn-outline"><Icon name="download" className="h-4 w-4" /> Export CSV</button>
      )} />
      <Segmented value={filter} onChange={setFilter} options={[{ v: "all", label: "All", count: rows.length }, { v: "new", label: "Unread", count: rows.filter((r) => r.status === "new").length }, ...types.map((t) => ({ v: t, label: t, count: rows.filter((r) => r.type === t).length }))]} />
      {shown.length === 0 ? <Empty icon="inbox" text="No enquiries yet." /> : (
        <div className="space-y-3">
          {shown.map((q) => (
            <div key={q.id} className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-forest/5">
              <button onClick={() => toggle(q)} className="flex w-full items-center gap-3 p-4 text-left md:p-5">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${q.status === "new" ? "bg-brass" : "bg-transparent"}`} />
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-forest ${q.status === "new" ? "font-bold" : "font-semibold"}`}>{q.name || q.email}</p>
                  <p className="truncate text-sm text-muted">{q.data["Message"] || q.data["Make and model"] || q.email}</p>
                  <p className="text-xs text-muted">{fmtDate(q.created_at)}</p>
                </div>
                <div className="flex flex-col items-end gap-1"><span className="rounded-full bg-sand px-2.5 py-1 text-[11px] font-semibold text-forest">{q.type}</span><Pill v={q.status} /></div>
              </button>
              <AnimatePresence initial={false}>
                {open === q.id && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                    <div className="border-t border-forest/10 bg-cream/60 p-4 md:p-5">
                      <dl className="grid gap-3 text-sm sm:grid-cols-2">
                        {Object.entries(q.data).filter(([, v]) => v).map(([k, v]) => (
                          <div key={k} className={k === "Message" || k === "Condition notes" ? "sm:col-span-2" : ""}><dt className="text-xs uppercase tracking-wider text-muted">{k}</dt><dd className="whitespace-pre-wrap break-words font-medium text-forest">{v}</dd></div>
                        ))}
                      </dl>
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        {q.email && <a href={`mailto:${q.email}?subject=${encodeURIComponent(`Re: your ${q.type.toLowerCase()} enquiry`)}`} onClick={() => setStatus(q, "replied")} className="btn-forest px-4"><Icon name="mail" className="h-4 w-4" /> Reply</a>}
                        {q.phone && <a href={`tel:${telHref(q.phone)}`} className="btn-outline px-4"><Icon name="phone" className="h-4 w-4" /> Call</a>}
                        <select value={q.status} onChange={(e) => setStatus(q, e.target.value as EnquiryStatus)} className="rounded-full border border-forest/15 bg-white px-4 py-2.5 text-sm font-semibold capitalize">{["new", "read", "replied"].map((s) => <option key={s}>{s}</option>)}</select>
                        <span className="ml-auto"><IconBtn icon="trash" label="Delete" danger onClick={() => del(q)} /></span>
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
