import { useEffect, useState } from "react";
import { Link, Navigate, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import * as store from "../lib/store";
import Icon from "../components/Icon";
import { ConfirmProvider, Spinner, ToastProvider } from "./ui";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CaravanList from "./pages/CaravanList";
import CaravanEditor from "./pages/CaravanEditor";
import Orders from "./pages/Orders";
import Enquiries from "./pages/Enquiries";
import ReviewsAdmin from "./pages/ReviewsAdmin";
import GalleryAdmin from "./pages/GalleryAdmin";
import SettingsAdmin from "./pages/SettingsAdmin";

const NAV = [
  { to: "/admin", label: "Dashboard", icon: "grid", end: true },
  { to: "/admin/caravans", label: "Caravans", icon: "tag" },
  { to: "/admin/orders", label: "Orders", icon: "bag" },
  { to: "/admin/enquiries", label: "Enquiries", icon: "inbox" },
  { to: "/admin/reviews", label: "Reviews", icon: "star" },
  { to: "/admin/gallery", label: "Gallery", icon: "image" },
  { to: "/admin/settings", label: "Settings", icon: "cog" },
];

function Sidebar({ user, onLogout, onNavigate }: { user: string; onLogout: () => void; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col bg-pine text-white">
      <div className="flex items-center gap-2.5 px-6 py-6">
        <img src="/favicon.svg" alt="" className="h-9 w-9" />
        <span className="leading-none"><span className="block font-display text-lg font-semibold">Affordable Caravans UK</span><span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-brass">Admin</span></span>
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} onClick={onNavigate} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${isActive ? "bg-brass text-pine" : "text-white/75 hover:bg-white/10 hover:text-white"}`}>
            <Icon name={n.icon} className="h-5 w-5" /> {n.label}
          </NavLink>
        ))}
      </nav>
      <div className="space-y-1 border-t border-white/10 p-3">
        <Link to="/" target="_blank" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/75 hover:bg-white/10"><Icon name="external" className="h-5 w-5" /> View website</Link>
        <button onClick={onLogout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/75 hover:bg-white/10"><Icon name="logout" className="h-5 w-5" /> Sign out</button>
        <p className="truncate px-4 pt-2 text-xs text-white/40">{user}</p>
      </div>
    </div>
  );
}

export default function AdminApp() {
  const [user, setUser] = useState<string | null | undefined>(undefined);
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    store.currentUser().then(setUser);
    const sub = store.sb?.auth.onAuthStateChange((_e, s) => setUser(s?.user.email ?? null));
    return () => sub?.data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const logout = async () => {
    await store.signOut();
    setUser(null);
  };

  if (user === undefined) return <div className="flex min-h-screen items-center justify-center bg-cream"><Spinner /></div>;
  if (!user) return <ToastProvider><Login onLogin={setUser} /></ToastProvider>;

  const current = NAV.slice().reverse().find((n) => pathname.startsWith(n.to));

  return (
    <ToastProvider>
      <ConfirmProvider>
        <div className="min-h-screen bg-[#f3efe6]">
          <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block"><Sidebar user={user} onLogout={logout} /></aside>

          <header className="sticky top-0 z-40 flex items-center justify-between bg-pine px-4 py-3 text-white lg:hidden">
            <button onClick={() => setMenu(true)} className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10" aria-label="Open menu"><Icon name="menu" /></button>
            <span className="font-display text-lg">{current?.label ?? "Admin"}</span>
            <Link to="/admin/caravans/new" className="flex h-10 w-10 items-center justify-center rounded-xl bg-brass text-pine" aria-label="Add caravan"><Icon name="plus" /></Link>
          </header>

          <AnimatePresence>
            {menu && (
              <>
                <motion.div className="fixed inset-0 z-50 bg-black/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenu(false)} />
                <motion.aside className="fixed inset-y-0 left-0 z-50 w-72 lg:hidden" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", damping: 30, stiffness: 280 }}>
                  <Sidebar user={user} onLogout={logout} onNavigate={() => setMenu(false)} />
                </motion.aside>
              </>
            )}
          </AnimatePresence>

          <main className="px-4 py-6 md:px-8 md:py-10 lg:ml-64">
            {store.MODE === "demo" && (
              <div className="mb-6 flex items-start gap-3 rounded-2xl bg-amber-100 p-4 text-sm text-amber-900">
                <Icon name="shield" className="h-5 w-5 shrink-0" />
                <span><strong>Demo mode.</strong> Changes are saved in this browser only and customers will not see them. Connect Supabase (see ADMIN_SETUP.md) to go live.</span>
              </div>
            )}
            <div className="mx-auto max-w-6xl">
              <Routes>
                <Route index element={<Dashboard />} />
                <Route path="caravans" element={<CaravanList />} />
                <Route path="caravans/new" element={<CaravanEditor />} />
                <Route path="caravans/:id" element={<CaravanEditor />} />
                <Route path="orders" element={<Orders />} />
                <Route path="enquiries" element={<Enquiries />} />
                <Route path="reviews" element={<ReviewsAdmin />} />
                <Route path="gallery" element={<GalleryAdmin />} />
                <Route path="settings" element={<SettingsAdmin user={user} />} />
                <Route path="*" element={<Navigate to="/admin" replace />} />
              </Routes>
            </div>
          </main>
        </div>
      </ConfirmProvider>
    </ToastProvider>
  );
}
