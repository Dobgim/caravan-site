import { useEffect, useState } from "react";
import { useData } from "../../context/DataContext";
import * as store from "../../lib/store";
import type { Settings } from "../../lib/types";
import Icon from "../../components/Icon";
import { Card, IconBtn, Loading, PageHead, useToast } from "../ui";

export default function SettingsAdmin({ user }: { user: string }) {
  const [s, setS] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [pw, setPw] = useState("");
  const toast = useToast();
  const { refresh } = useData();
  useEffect(() => { store.getSettings().then(setS); }, []);
  if (!s) return <Loading />;

  const up = (k: keyof Settings) => (e: React.ChangeEvent<HTMLInputElement>) => setS({ ...s, [k]: e.target.value });
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await store.saveSettings({ ...s, address: s.address.filter((l) => l.trim()), hours: s.hours.filter(([d]) => d.trim()) });
      toast("Settings saved");
      refresh();
    } catch (err) { toast((err as Error).message, "err"); } finally { setSaving(false); }
  };
  const changePw = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await store.changePassword(pw); setPw(""); toast("Password updated"); } catch (err) { toast((err as Error).message, "err"); }
  };

  return (
    <>
      <PageHead title="Settings" sub="Business details shown across the website" />
      <form onSubmit={save} className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-xl font-semibold text-forest">Contact details</h2>
          <div className="grid gap-4">
            <label><span className="label">Business name</span><input value={s.name} onChange={up("name")} className="field" /></label>
            <label><span className="label">Order email (orders and enquiries go here)</span><input type="email" required value={s.orderEmail} onChange={up("orderEmail")} className="field" /></label>
            <label><span className="label">Phone (optional, leave empty to show WhatsApp only)</span><input type="tel" value={s.phone} onChange={up("phone")} className="field" /></label>
            <label><span className="label">WhatsApp number (optional, e.g. 447700900123)</span><input inputMode="numeric" value={s.whatsapp} onChange={up("whatsapp")} className="field" /></label>
            <label><span className="label">Company registration line (optional)</span><input value={s.companyNo} onChange={up("companyNo")} placeholder="Registered in England & Wales No. 01234567" className="field" /></label>
            <label><span className="label">Top bar message</span><input value={s.deliveryNote} onChange={up("deliveryNote")} className="field" /></label>
          </div>
        </Card>
        <div className="space-y-5">
          <Card>
            <h2 className="mb-4 text-xl font-semibold text-forest">Address</h2>
            <div className="space-y-2">
              {s.address.map((line, i) => (
                <div key={i} className="flex gap-2">
                  <input value={line} onChange={(e) => setS({ ...s, address: s.address.map((l, k) => (k === i ? e.target.value : l)) })} className="field" />
                  <IconBtn icon="trash" label="Remove line" danger onClick={() => setS({ ...s, address: s.address.filter((_, k) => k !== i) })} />
                </div>
              ))}
              <button type="button" onClick={() => setS({ ...s, address: [...s.address, ""] })} className="text-sm font-semibold text-brass-2">+ Add line</button>
            </div>
            <label className="mt-4 block"><span className="label">Map search (Contact page)</span><input value={s.mapQuery} onChange={up("mapQuery")} placeholder="Postcode or place" className="field" /></label>
          </Card>
          <Card>
            <h2 className="mb-4 text-xl font-semibold text-forest">Opening hours</h2>
            <div className="space-y-2">
              {s.hours.map(([d, h], i) => (
                <div key={i} className="flex gap-2">
                  <input value={d} onChange={(e) => setS({ ...s, hours: s.hours.map((x, k) => (k === i ? [e.target.value, x[1]] : x)) })} className="field" placeholder="Day" />
                  <input value={h} onChange={(e) => setS({ ...s, hours: s.hours.map((x, k) => (k === i ? [x[0], e.target.value] : x)) })} className="field" placeholder="Hours" />
                  <IconBtn icon="trash" label="Remove" danger onClick={() => setS({ ...s, hours: s.hours.filter((_, k) => k !== i) })} />
                </div>
              ))}
              <button type="button" onClick={() => setS({ ...s, hours: [...s.hours, ["", ""]] })} className="text-sm font-semibold text-brass-2">+ Add row</button>
            </div>
          </Card>
        </div>
        <div className="lg:col-span-2"><button disabled={saving} className="btn-brass w-full py-4 sm:w-auto sm:px-10">{saving ? "Saving..." : "Save Settings"}</button></div>
      </form>

      <Card className="mt-8 max-w-xl">
        <h2 className="text-xl font-semibold text-forest">Account</h2>
        <p className="mt-1 flex items-center gap-2 text-sm text-muted"><Icon name="user" className="h-4 w-4" /> {user}</p>
        {store.MODE === "live" ? (
          <form onSubmit={changePw} className="mt-4 flex gap-2">
            <input type="password" minLength={8} required value={pw} onChange={(e) => setPw(e.target.value)} placeholder="New password (8+ characters)" autoComplete="new-password" className="field" />
            <button className="btn-forest shrink-0">Update</button>
          </form>
        ) : <p className="mt-3 text-sm text-muted">Password changes are available once Supabase is connected.</p>}
      </Card>
    </>
  );
}
