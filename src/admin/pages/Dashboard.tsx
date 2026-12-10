import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatGBP } from "../../config";
import * as store from "../../lib/store";
import type { Caravan, Enquiry, Order, Review } from "../../lib/types";
import Icon from "../../components/Icon";
import QuickPrice from "../QuickPrice";
import { Card, Empty, fmtDate, Loading, PageHead, Pill } from "../ui";

export default function Dashboard() {
  const [d, setD] = useState<{ c: Caravan[]; o: Order[]; e: Enquiry[]; r: Review[] } | null>(null);
  useEffect(() => {
    Promise.all([store.list("caravans"), store.list("orders"), store.list("enquiries"), store.list("reviews")])
      .then(([c, o, e, r]) => setD({ c, o, e, r }))
      .catch(() => setD({ c: [], o: [], e: [], r: [] }));
  }, []);
  if (!d) return <Loading />;

  const available = d.c.filter((x) => x.status === "available");
  const stats = [
    { label: "For sale", value: available.length, icon: "tag", to: "/admin/caravans" },
    { label: "New orders", value: d.o.filter((x) => x.status === "new").length, icon: "bag", to: "/admin/orders" },
    { label: "New enquiries", value: d.e.filter((x) => x.status === "new").length, icon: "inbox", to: "/admin/enquiries" },
    { label: "Reviews to approve", value: d.r.filter((x) => !x.approved).length, icon: "star", to: "/admin/reviews" },
  ];
  const sales = d.o.filter((o) => o.status === "paid" || o.status === "completed").reduce((n, o) => n + o.total, 0);

  return (
    <>
      <PageHead title="Dashboard" sub={new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} action={<Link to="/admin/caravans/new" className="btn-brass"><Icon name="plus" className="h-4 w-4" /> Add Caravan</Link>} />
      <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className="group rounded-3xl bg-white p-5 shadow-sm ring-1 ring-forest/5 transition hover:-translate-y-0.5 hover:shadow-lg">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sand text-forest transition group-hover:bg-brass"><Icon name={s.icon} /></span>
            <p className="mt-4 font-display text-4xl font-semibold text-forest">{s.value}</p>
            <p className="text-sm text-muted">{s.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <Card className="bg-forest text-white ring-0 lg:col-span-1">
          <p className="text-sm text-white/60">Stock value (for sale)</p>
          <p className="mt-1 font-display text-4xl font-semibold text-brass">{formatGBP(available.reduce((n, c) => n + c.price, 0))}</p>
          <p className="mt-5 text-sm text-white/60">Paid and completed orders</p>
          <p className="mt-1 font-display text-3xl font-semibold">{formatGBP(sales)}</p>
          <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs">
            {(["reserved", "sold", "hidden"] as const).map((s) => (
              <div key={s} className="rounded-xl bg-white/10 py-2"><p className="text-lg font-semibold">{d.c.filter((c) => c.status === s).length}</p><p className="capitalize text-white/60">{s}</p></div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-forest">Latest orders</h2>
            <Link to="/admin/orders" className="text-sm font-semibold text-brass-2">View all</Link>
          </div>
          {d.o.length === 0 ? <Empty icon="bag" text="No orders yet. They appear here when customers check out." /> : (
            <ul className="divide-y divide-forest/10">
              {d.o.slice(0, 5).map((o) => (
                <li key={o.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-forest">{o.name} <span className="font-normal text-muted">/ {o.ref}</span></p>
                    <p className="truncate text-xs text-muted">{o.items.map((i) => i.name).join(", ")} / {fmtDate(o.created_at)}</p>
                  </div>
                  <span className="hidden text-sm font-semibold sm:block">{formatGBP(o.total)}</span>
                  <Pill v={o.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="mt-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold text-forest">Your caravans</h2>
            <p className="text-xs text-muted">Tap a price to change it. It saves when you press Enter or tap away.</p>
          </div>
          <Link to="/admin/caravans" className="text-sm font-semibold text-brass-2">Manage all</Link>
        </div>
        {d.c.length === 0 ? <Empty icon="tag" text="No caravans yet." action={<Link to="/admin/caravans/new" className="btn-brass">Add a caravan</Link>} /> : (
          <ul className="divide-y divide-forest/10">
            {d.c.map((c) => (
              <li key={c.id} className="flex items-center gap-3 py-3">
                <Link to={`/admin/caravans/${c.id}`} className="h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-sand">
                  {c.images[0] && <img src={c.images[0]} alt="" className="h-full w-full object-cover" style={{ objectPosition: c.focus }} />}
                </Link>
                <div className="min-w-0 flex-1">
                  <Link to={`/admin/caravans/${c.id}`} className="block truncate font-semibold text-forest hover:text-brass-2">{c.name}</Link>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-muted"><span className="whitespace-nowrap">{c.year} / {c.berths} berth</span><span className="hidden sm:inline-flex"><Pill v={c.status} /></span></div>
                </div>
                <QuickPrice c={c} onSaved={(s) => setD((x) => x && { ...x, c: x.c.map((y) => (y.id === s.id ? s : y)) })} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["plus", "Add caravan", "/admin/caravans/new"], ["image", "Upload to gallery", "/admin/gallery"], ["star", "Add a review", "/admin/reviews"], ["cog", "Business details", "/admin/settings"]].map(([ic, t, to]) => (
          <Link key={t} to={to} className="flex items-center gap-3 rounded-2xl bg-white p-4 text-sm font-semibold text-forest ring-1 ring-forest/5 hover:bg-sand"><Icon name={ic} className="h-5 w-5 text-brass-2" /> {t}</Link>
        ))}
      </div>
    </>
  );
}
