import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useData } from "../../context/DataContext";
import * as store from "../../lib/store";
import { uid, type Review } from "../../lib/types";
import Icon from "../../components/Icon";
import Stars from "../../components/Stars";
import { Empty, fmtDate, IconBtn, Loading, PageHead, Pill, Segmented, useConfirm, useToast } from "../ui";

export default function ReviewsAdmin() {
  const [rows, setRows] = useState<Review[] | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "approved">("all");
  const [edit, setEdit] = useState<Review | null>(null);
  const toast = useToast();
  const confirm = useConfirm();
  const { refresh } = useData();
  const load = () => store.list("reviews").then(setRows).catch((e) => { toast(e.message, "err"); setRows([]); });
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const saveRow = async (r: Review, msg: string) => {
    try {
      await store.save("reviews", r);
      toast(msg);
      setEdit(null);
      load();
      refresh();
    } catch (e) { toast((e as Error).message, "err"); }
  };
  const del = async (r: Review) => {
    if (!(await confirm(`Delete review by ${r.name}?`))) return;
    await store.remove("reviews", r.id);
    toast("Review deleted");
    load();
    refresh();
  };

  if (!rows) return <Loading />;
  const shown = rows.filter((r) => filter === "all" || (filter === "approved") === r.approved);
  return (
    <>
      <PageHead title="Reviews" sub="Reviews left on the website wait here for approval" action={<button onClick={() => setEdit({ id: uid(), name: "", town: "", rating: 5, text: "", approved: true })} className="btn-brass"><Icon name="plus" className="h-4 w-4" /> Add Review</button>} />
      <Segmented value={filter} onChange={setFilter} options={[{ v: "all", label: "All", count: rows.length }, { v: "pending", label: "Pending", count: rows.filter((r) => !r.approved).length }, { v: "approved", label: "Approved", count: rows.filter((r) => r.approved).length }]} />
      {shown.length === 0 ? <Empty icon="star" text="No reviews here." /> : (
        <div className="grid gap-3 md:grid-cols-2">
          {shown.map((r) => (
            <div key={r.id} className="flex flex-col rounded-3xl bg-white p-5 shadow-sm ring-1 ring-forest/5">
              <div className="flex items-start justify-between gap-3">
                <div><p className="font-semibold text-forest">{r.name}</p><p className="text-xs text-muted">{r.town} / {fmtDate(r.created_at)}</p></div>
                <Pill v={r.approved ? "approved" : "pending"} />
              </div>
              <div className="mt-2"><Stars n={r.rating} /></div>
              <p className="mt-2 flex-1 text-sm text-ink">{r.text}</p>
              <div className="mt-4 flex items-center gap-1 border-t border-forest/10 pt-3">
                <button onClick={() => saveRow({ ...r, approved: !r.approved }, r.approved ? "Review hidden" : "Review published")} className={`btn px-4 py-2 ${r.approved ? "border border-forest/20 text-forest" : "bg-forest text-cream"}`}>
                  <Icon name={r.approved ? "eyeoff" : "check"} className="h-4 w-4" /> {r.approved ? "Hide" : "Approve"}
                </button>
                <span className="ml-auto flex"><IconBtn icon="edit" label="Edit" onClick={() => setEdit(r)} /><IconBtn icon="trash" label="Delete" danger onClick={() => del(r)} /></span>
              </div>
            </div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {edit && (
          <motion.div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/50 sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setEdit(null)}>
            <motion.form initial={{ y: 60 }} animate={{ y: 0 }} exit={{ y: 60 }} onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); saveRow(edit, "Review saved"); }} className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-6 sm:rounded-3xl">
              <h2 className="text-2xl font-semibold text-forest">{rows.some((r) => r.id === edit.id) ? "Edit review" : "Add review"}</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label><span className="label">Name *</span><input required value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} className="field" /></label>
                <label><span className="label">Town</span><input value={edit.town} onChange={(e) => setEdit({ ...edit, town: e.target.value })} className="field" /></label>
              </div>
              <span className="label mt-4">Rating</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setEdit({ ...edit, rating: n })} className="p-1 text-brass" aria-label={`${n} stars`}><Icon name="star" fill={n <= edit.rating} className={`h-8 w-8 ${n <= edit.rating ? "" : "opacity-30"}`} /></button>
                ))}
              </div>
              <label className="mt-4 block"><span className="label">Review *</span><textarea required rows={4} value={edit.text} onChange={(e) => setEdit({ ...edit, text: e.target.value })} className="field resize-none" /></label>
              <label className="mt-4 flex items-center gap-3 text-sm"><input type="checkbox" checked={edit.approved} onChange={(e) => setEdit({ ...edit, approved: e.target.checked })} className="h-5 w-5 accent-[#c8963e]" /> Show on website</label>
              <div className="mt-6 grid grid-cols-2 gap-3"><button type="button" onClick={() => setEdit(null)} className="btn-outline">Cancel</button><button className="btn-brass">Save</button></div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
