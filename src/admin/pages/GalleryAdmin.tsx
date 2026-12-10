import { useEffect, useRef, useState } from "react";
import { useData } from "../../context/DataContext";
import * as store from "../../lib/store";
import { uid, type GalleryItem } from "../../lib/types";
import ImageUploader from "../ImageUploader";
import { Card, Empty, IconBtn, Loading, PageHead, useConfirm, useToast } from "../ui";

const TAGS = ["Stock", "On site", "On the road", "Places", "Customers", "Events"];

export default function GalleryAdmin() {
  const [rows, setRows] = useState<GalleryItem[] | null>(null);
  const [newTag, setNewTag] = useState("Stock");
  const toast = useToast();
  const confirm = useConfirm();
  const { refresh } = useData();
  const seen = useRef(new Set<string>());
  const count = useRef(0);
  useEffect(() => { count.current = rows?.length ?? 0; }, [rows]);
  const load = () => store.list("gallery").then(setRows).catch((e) => { toast(e.message, "err"); setRows([]); });
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // the uploader hands back the full list; anything new becomes a gallery item
  const onUploaded = async (urls: string[]) => {
    // called once per finished photo with the growing list; only act on ones not handled yet
    const fresh = urls.filter((u) => !seen.current.has(u));
    if (!fresh.length) return;
    fresh.forEach((u) => seen.current.add(u));
    const items = fresh.map((src) => ({ id: uid(), src, caption: "", tag: newTag, sort: ++count.current }));
    try {
      for (const it of items) await store.save("gallery", it);
      setRows((r) => [...(r ?? []), ...items]);
      toast(`${items.length} photo${items.length > 1 ? "s" : ""} added`);
      refresh();
    } catch (e) { toast((e as Error).message, "err"); }
  };

  const update = async (g: GalleryItem) => {
    setRows((r) => r?.map((x) => (x.id === g.id ? g : x)) ?? null);
    try { await store.save("gallery", g); refresh(); } catch (e) { toast((e as Error).message, "err"); }
  };
  const del = async (g: GalleryItem) => {
    if (!(await confirm("Delete this photo?"))) return;
    await store.remove("gallery", g.id);
    await store.deleteImage(g.src).catch(() => {});
    toast("Photo deleted");
    setRows((r) => r?.filter((x) => x.id !== g.id) ?? null);
    refresh();
  };
  const move = async (i: number, d: number) => {
    if (!rows) return;
    const j = i + d;
    if (j < 0 || j >= rows.length) return;
    const all = [...rows];
    [all[i], all[j]] = [all[j], all[i]];
    const renum = all.map((x, k) => ({ ...x, sort: k + 1 }));
    setRows(renum);
    await store.saveMany("gallery", [renum[i], renum[j]]).catch((e) => toast(e.message, "err"));
    refresh();
  };

  if (!rows) return <Loading />;
  return (
    <>
      <PageHead title="Gallery" sub={`${rows.length} photos on the Gallery page`} />
      <Card className="mb-6">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <span className="label mb-0">Category for new photos</span>
          <select value={newTag} onChange={(e) => setNewTag(e.target.value)} className="rounded-full border border-forest/15 bg-cream px-4 py-2 text-sm font-semibold">{TAGS.map((t) => <option key={t}>{t}</option>)}</select>
        </div>
        <ImageUploader images={[]} onChange={onUploaded} label="Upload photos" />
      </Card>
      {rows.length === 0 ? <Empty icon="image" text="No gallery photos yet." /> : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((g, i) => (
            <div key={g.id} className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-forest/5">
              <img src={g.src} alt={g.caption} loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <div className="space-y-2 p-3">
                <input defaultValue={g.caption} onBlur={(e) => e.target.value !== g.caption && update({ ...g, caption: e.target.value })} placeholder="Caption" className="field py-2" />
                <div className="flex items-center gap-1">
                  <select value={g.tag} onChange={(e) => update({ ...g, tag: e.target.value })} className="flex-1 rounded-xl border border-forest/15 bg-cream px-3 py-2 text-sm">{Array.from(new Set([...TAGS, g.tag])).map((t) => <option key={t}>{t}</option>)}</select>
                  <IconBtn icon="left" label="Move earlier" onClick={() => move(i, -1)} disabled={i === 0} />
                  <IconBtn icon="right" label="Move later" onClick={() => move(i, 1)} disabled={i === rows.length - 1} />
                  <IconBtn icon="trash" label="Delete" danger onClick={() => del(g)} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
