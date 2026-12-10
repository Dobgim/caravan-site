import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { formatGBP } from "../../config";
import { useData } from "../../context/DataContext";
import * as store from "../../lib/store";
import { slugify, uid, type Caravan } from "../../lib/types";
import Icon from "../../components/Icon";
import ImageUploader from "../ImageUploader";
import { Card, Loading, PageHead, useConfirm, useToast } from "../ui";

const blank = (): Caravan => ({
  id: uid(), slug: "", name: "", year: new Date().getFullYear() - 5, price: 0, berths: 4, layout: "", axle: "Single", length: "", mtplm: 0,
  condition: "Very good", images: [], focus: "center 50%", summary: "", features: [], badge: "", status: "available", featured: false, sort: 0,
});

const QUICK_FEATURES = ["Damp tested", "Motor mover", "Full awning", "Alarm fitted", "Solar panel", "Tracker", "Fixed bed", "Blown-air heating", "Alde heating", "Spare wheel"];

export default function CaravanEditor() {
  const { id } = useParams();
  const isNew = !id;
  const nav = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();
  const { refresh } = useData();
  const [c, setC] = useState<Caravan | null>(isNew ? blank() : null);
  const [original, setOriginal] = useState<string[]>([]);
  const [all, setAll] = useState<Caravan[]>([]);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [feature, setFeature] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    store.list("caravans").then((rows) => {
      setAll(rows);
      if (!isNew) {
        const found = rows.find((r) => r.id === id);
        if (!found) { toast("Caravan not found", "err"); nav("/admin/caravans"); return; }
        setC(found);
        setOriginal(found.images);
      } else {
        setC((x) => x && { ...x, sort: rows.length + 1 });
      }
    });
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!c) return <Loading />;

  const set = <K extends keyof Caravan>(k: K, v: Caravan[K]) =>
    setC((x) => {
      if (!x) return x;
      const n = { ...x, [k]: v };
      if (!slugTouched && (k === "name" || k === "year")) n.slug = slugify(`${n.name} ${n.year}`);
      return n;
    });
  const num = (k: "year" | "price" | "berths" | "mtplm") => (e: React.ChangeEvent<HTMLInputElement>) => set(k, Number(e.target.value));
  const txt = (k: "name" | "layout" | "length" | "summary" | "badge") => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value);

  const addFeature = (f: string) => {
    const v = f.trim();
    if (v && !c.features.includes(v)) set("features", [...c.features, v]);
    setFeature("");
  };

  const pickFocus = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - r.left) / r.width) * 100);
    const y = Math.round(((e.clientY - r.top) / r.height) * 100);
    set("focus", `${x}% ${y}%`);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!c.images.length && !(await confirm("Save without photos?", "Listings look much better with at least one photo.", "Save anyway"))) return;
    const slug = slugify(c.slug || `${c.name} ${c.year}`);
    const taken = all.some((x) => x.slug === slug && x.id !== c.id);
    const final = { ...c, slug: taken ? `${slug}-${c.id.slice(0, 4)}` : slug, badge: c.badge?.trim() || undefined };
    setSaving(true);
    try {
      await store.save("caravans", final);
      // tidy up photos removed during this edit
      await Promise.allSettled(original.filter((u) => !final.images.includes(u)).map(store.deleteImage));
      toast(isNew ? "Caravan added" : "Changes saved");
      refresh();
      nav("/admin/caravans");
    } catch (err) {
      toast((err as Error).message, "err");
    } finally {
      setSaving(false);
    }
  };

  const del = async () => {
    if (!(await confirm(`Delete ${c.name || "this caravan"}?`, "This cannot be undone."))) return;
    await store.remove("caravans", c.id);
    await Promise.allSettled(c.images.map(store.deleteImage));
    toast("Caravan deleted");
    refresh();
    nav("/admin/caravans");
  };

  return (
    <form onSubmit={save} className="pb-28">
      <Link to="/admin/caravans" className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted hover:text-forest"><Icon name="back" className="h-4 w-4" /> All caravans</Link>
      <PageHead title={isNew ? "Add caravan" : "Edit caravan"} sub={!isNew ? `/caravans-for-sale/${c.slug}` : undefined} action={!isNew && c.status !== "hidden" ? <a href={`/caravans-for-sale/${c.slug}`} target="_blank" rel="noreferrer" className="btn-outline"><Icon name="external" className="h-4 w-4" /> View live</a> : undefined} />

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <Card>
            <h2 className="mb-4 text-xl font-semibold text-forest">Photos</h2>
            <ImageUploader images={c.images} onChange={(imgs) => set("images", imgs)} />
            {c.images[0] && (
              <div className="mt-5">
                <p className="label">Cover crop: tap the part of the photo to keep in view</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div onClick={pickFocus} className="relative cursor-crosshair overflow-hidden rounded-2xl">
                    <img src={c.images[0]} alt="" className="w-full select-none" draggable={false} />
                    <span className="pointer-events-none absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_2px_#c8963e]" style={{ left: c.focus?.split(" ")[0] ?? "50%", top: c.focus?.split(" ")[1] ?? "50%" }} />
                  </div>
                  <div>
                    <div className="aspect-[4/3] overflow-hidden rounded-2xl"><img src={c.images[0]} alt="" className="h-full w-full object-cover" style={{ objectPosition: c.focus }} /></div>
                    <p className="mt-1 text-center text-xs text-muted">How the card looks</p>
                  </div>
                </div>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="mb-4 text-xl font-semibold text-forest">Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="sm:col-span-2"><span className="label">Name *</span><input required value={c.name} onChange={txt("name")} placeholder="e.g. Swift Challenger 580" className="field" /></label>
              <label><span className="label">Price (&pound;) *</span><input required type="number" inputMode="numeric" min={0} value={c.price || ""} onChange={num("price")} className="field" /></label>
              <label><span className="label">Year *</span><input required type="number" inputMode="numeric" min={1950} max={2100} value={c.year || ""} onChange={num("year")} className="field" /></label>
              <label><span className="label">Berths</span><input type="number" inputMode="numeric" min={1} max={8} value={c.berths || ""} onChange={num("berths")} className="field" /></label>
              <label><span className="label">Axle</span><select value={c.axle} onChange={(e) => set("axle", e.target.value as Caravan["axle"])} className="field"><option>Single</option><option>Twin</option></select></label>
              <label><span className="label">Length</span><input value={c.length} onChange={txt("length")} placeholder="7.1 m" className="field" /></label>
              <label><span className="label">MTPLM (kg)</span><input type="number" inputMode="numeric" min={0} value={c.mtplm || ""} onChange={num("mtplm")} className="field" /></label>
              <label><span className="label">Condition</span><select value={c.condition} onChange={(e) => set("condition", e.target.value as Caravan["condition"])} className="field">{["Excellent", "Very good", "Good", "Project"].map((x) => <option key={x}>{x}</option>)}</select></label>
              <label><span className="label">Layout</span><input value={c.layout} onChange={txt("layout")} placeholder="Front lounge, end washroom" className="field" /></label>
              <label className="sm:col-span-2"><span className="label">Short description</span><textarea rows={3} value={c.summary} onChange={txt("summary")} maxLength={220} className="field resize-none" placeholder="One or two short sentences." /><span className="mt-1 block text-right text-xs text-muted">{c.summary.length}/220</span></label>
            </div>
          </Card>

          <Card>
            <h2 className="mb-4 text-xl font-semibold text-forest">Features</h2>
            <div className="flex gap-2">
              <input value={feature} onChange={(e) => setFeature(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addFeature(feature); } }} placeholder="Type a feature" className="field" />
              <button type="button" onClick={() => addFeature(feature)} className="btn-forest shrink-0 px-4"><Icon name="plus" className="h-4 w-4" /> Add</button>
            </div>
            {c.features.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {c.features.map((f) => (
                  <span key={f} className="inline-flex items-center gap-1.5 rounded-full bg-forest py-1.5 pr-1.5 pl-3.5 text-sm text-cream">
                    {f}
                    <button type="button" onClick={() => set("features", c.features.filter((x) => x !== f))} className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/20" aria-label={`Remove ${f}`}><Icon name="close" className="h-3.5 w-3.5" /></button>
                  </span>
                ))}
              </div>
            )}
            <p className="label mt-5">Quick add</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_FEATURES.filter((f) => !c.features.includes(f)).map((f) => (
                <button key={f} type="button" onClick={() => addFeature(f)} className="rounded-full bg-cream px-3 py-1.5 text-xs font-semibold text-forest ring-1 ring-forest/10 hover:bg-sand">+ {f}</button>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-5 lg:sticky lg:top-6 lg:self-start">
          <Card>
            <h2 className="mb-4 text-xl font-semibold text-forest">Publishing</h2>
            <span className="label">Status</span>
            <div className="grid grid-cols-2 gap-2">
              {(["available", "reserved", "sold", "hidden"] as const).map((s) => (
                <button key={s} type="button" onClick={() => set("status", s)} className={`rounded-xl px-3 py-2.5 text-sm font-semibold capitalize ring-1 transition ${c.status === s ? "bg-forest text-cream ring-forest" : "bg-cream text-forest ring-forest/10"}`}>{s}</button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted">Hidden listings are not shown on the website. Reserved and sold ones show but cannot be added to the basket.</p>
            <label className="mt-5 flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-cream p-3">
              <span><span className="block text-sm font-semibold text-forest">Featured</span><span className="text-xs text-muted">Shown first on the home page</span></span>
              <input type="checkbox" checked={!!c.featured} onChange={(e) => set("featured", e.target.checked)} className="h-5 w-5 accent-[#c8963e]" />
            </label>
            <label className="mt-4 block"><span className="label">Badge (optional)</span><input value={c.badge ?? ""} onChange={txt("badge")} placeholder="Just in, Price drop, Light tow..." maxLength={18} className="field" /></label>
            <label className="mt-4 block"><span className="label">Web address</span>
              <input value={c.slug} onChange={(e) => { setSlugTouched(true); set("slug", slugify(e.target.value)); }} className="field font-mono text-xs" />
            </label>
          </Card>

          <Card className="hidden lg:block">
            <p className="label">Summary</p>
            <p className="font-display text-2xl text-forest">{c.name || "Untitled"}</p>
            <p className="text-sm text-muted">{c.year} / {c.berths} berth / {c.images.length} photos</p>
            <p className="mt-2 font-display text-3xl font-semibold">{formatGBP(c.price)}</p>
          </Card>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-forest/10 bg-white/95 px-4 py-3 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-6xl items-center gap-3">
          {!isNew && <button type="button" onClick={del} className="btn border border-red-200 text-red-700 hover:bg-red-50"><Icon name="trash" className="h-4 w-4" /><span className="hidden sm:inline">Delete</span></button>}
          <Link to="/admin/caravans" className="btn-outline ml-auto">Cancel</Link>
          <button disabled={saving} className="btn-brass px-8">{saving ? "Saving..." : isNew ? "Add Caravan" : "Save Changes"}</button>
        </div>
      </div>
    </form>
  );
}
