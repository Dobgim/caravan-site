import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useData } from "../../context/DataContext";
import * as store from "../../lib/store";
import { uid, type Caravan, type CaravanStatus } from "../../lib/types";
import Icon from "../../components/Icon";
import QuickPrice from "../QuickPrice";
import { Empty, IconBtn, Loading, PageHead, Pill, Segmented, useConfirm, useToast } from "../ui";

const STATUSES: CaravanStatus[] = ["available", "reserved", "sold", "hidden"];

export default function CaravanList() {
  const [rows, setRows] = useState<Caravan[] | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | CaravanStatus>("all");
  const toast = useToast();
  const confirm = useConfirm();
  const { refresh } = useData();
  const nav = useNavigate();

  const load = () => store.list("caravans").then(setRows).catch((e) => { toast(e.message, "err"); setRows([]); });
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const shown = useMemo(
    () => (rows ?? []).filter((c) => (filter === "all" || c.status === filter) && (!q || `${c.name} ${c.year} ${c.layout}`.toLowerCase().includes(q.toLowerCase()))),
    [rows, q, filter],
  );

  const after = async (msg: string) => {
    toast(msg);
    await load();
    refresh();
  };

  const setStatus = async (c: Caravan, status: CaravanStatus) => {
    try {
      await store.save("caravans", { ...c, status });
      after(`${c.name} marked ${status}`);
    } catch (e) { toast((e as Error).message, "err"); }
  };
  const toggleFeatured = async (c: Caravan) => {
    try {
      await store.save("caravans", { ...c, featured: !c.featured });
      after(c.featured ? "Removed from featured" : "Featured on the home page");
    } catch (e) { toast((e as Error).message, "err"); }
  };
  const del = async (c: Caravan) => {
    if (!(await confirm(`Delete ${c.name}?`, "This removes the listing and its uploaded photos. It cannot be undone."))) return;
    try {
      await store.remove("caravans", c.id);
      await Promise.allSettled(c.images.map(store.deleteImage));
      after("Caravan deleted");
    } catch (e) { toast((e as Error).message, "err"); }
  };
  const duplicate = async (c: Caravan) => {
    const id = uid();
    try {
      await store.save("caravans", { ...c, id, slug: `${c.slug}-${id.slice(0, 4)}`, name: `${c.name} (copy)`, status: "hidden", featured: false, sort: (rows?.length ?? 0) + 1, created_at: undefined });
      toast("Copy created (hidden until you publish it)");
      nav(`/admin/caravans/${id}`);
      refresh();
    } catch (e) { toast((e as Error).message, "err"); }
  };
  const move = async (c: Caravan, d: number) => {
    if (!rows) return;
    const all = [...rows];
    const i = all.findIndex((x) => x.id === c.id);
    const j = i + d;
    if (j < 0 || j >= all.length) return;
    [all[i], all[j]] = [all[j], all[i]];
    const renum = all.map((x, k) => ({ ...x, sort: k + 1 }));
    setRows(renum);
    try {
      await store.saveMany("caravans", [renum[i], renum[j]]);
      refresh();
    } catch (e) { toast((e as Error).message, "err"); }
  };

  if (!rows) return <Loading />;
  return (
    <>
      <PageHead title="Caravans" sub={`${rows.length} listings`} action={<Link to="/admin/caravans/new" className="btn-brass"><Icon name="plus" className="h-4 w-4" /> Add Caravan</Link>} />
      <label className="relative mb-4 block">
        <Icon name="search" className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search caravans" className="field pl-11" />
      </label>
      <Segmented value={filter} onChange={setFilter} options={[{ v: "all", label: "All", count: rows.length }, ...STATUSES.map((s) => ({ v: s, label: s[0].toUpperCase() + s.slice(1), count: rows.filter((c) => c.status === s).length }))]} />

      {shown.length === 0 ? (
        <Empty icon="tag" text={rows.length ? "No caravans match." : "No caravans yet."} action={<Link to="/admin/caravans/new" className="btn-brass">Add your first caravan</Link>} />
      ) : (
        <div className="space-y-3">
          {shown.map((c) => (
            <div key={c.id} className="flex flex-col gap-3 rounded-3xl bg-white p-3 shadow-sm ring-1 ring-forest/5 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <Link to={`/admin/caravans/${c.id}`} className="shrink-0">
                <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-2xl bg-sand">
                  {c.images[0] ? <img src={c.images[0]} alt="" className="h-full w-full object-cover" style={{ objectPosition: c.focus }} /> : <Icon name="image" className="m-auto mt-6 h-8 w-8 text-forest/30" />}
                  {c.featured && <span className="absolute top-1.5 left-1.5 rounded-full bg-brass p-1 text-pine"><Icon name="star" fill className="h-3 w-3" /></span>}
                </div>
                </Link>
                <div className="min-w-0">
                  <Link to={`/admin/caravans/${c.id}`} className="block truncate font-display text-lg font-semibold text-forest hover:text-brass-2">{c.name}</Link>
                  <p className="text-sm text-muted">{c.year} / {c.berths} berth / {c.images.length} photo{c.images.length === 1 ? "" : "s"}</p>
                  <div className="mt-1"><QuickPrice c={c} onSaved={(s) => setRows((r) => r?.map((x) => (x.id === s.id ? s : x)) ?? null)} /></div>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-forest/10 pt-2 sm:border-0 sm:pt-0">
                <select value={c.status} onChange={(e) => setStatus(c, e.target.value as CaravanStatus)} className="rounded-full border border-forest/15 bg-cream px-3 py-2 text-xs font-semibold capitalize" aria-label="Status">
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <span className="hidden sm:inline"><Pill v={c.status} /></span>
                <div className="ml-auto flex flex-wrap justify-end">
                  {filter === "all" && !q && <><IconBtn icon="up" label="Move up" onClick={() => move(c, -1)} /><IconBtn icon="down" label="Move down" onClick={() => move(c, 1)} /></>}
                  <IconBtn icon="star" label={c.featured ? "Unfeature" : "Feature on home page"} onClick={() => toggleFeatured(c)} />
                  <IconBtn icon="copy" label="Duplicate" onClick={() => duplicate(c)} />
                  <IconBtn icon="edit" label="Edit" onClick={() => nav(`/admin/caravans/${c.id}`)} />
                  <IconBtn icon="trash" label="Delete" danger onClick={() => del(c)} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
