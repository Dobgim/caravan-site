import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Icon from "../components/Icon";

/* Toasts ------------------------------------------------------------ */
type Toast = { id: number; text: string; tone: "ok" | "err" };
const ToastCtx = createContext<(text: string, tone?: "ok" | "err") => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Toast[]>([]);
  const push = useCallback((text: string, tone: "ok" | "err" = "ok") => {
    const id = Date.now() + Math.random();
    setList((l) => [...l, { id, text, tone }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), tone === "err" ? 6000 : 3000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4">
        <AnimatePresence>
          {list.map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className={`flex max-w-md items-center gap-2 rounded-2xl px-5 py-3 text-sm font-medium text-white shadow-2xl ${t.tone === "ok" ? "bg-forest" : "bg-red-700"}`}>
              <Icon name={t.tone === "ok" ? "check" : "close"} className="h-4 w-4 shrink-0" /> {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

/* Confirm dialog ---------------------------------------------------- */
type Ask = { title: string; text?: string; confirm?: string; resolve: (v: boolean) => void };
const ConfirmCtx = createContext<(title: string, text?: string, confirm?: string) => Promise<boolean>>(async () => false);
export const useConfirm = () => useContext(ConfirmCtx);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [ask, setAsk] = useState<Ask | null>(null);
  const open = useCallback((title: string, text?: string, confirm?: string) => new Promise<boolean>((resolve) => setAsk({ title, text, confirm, resolve })), []);
  const close = (v: boolean) => {
    ask?.resolve(v);
    setAsk(null);
  };
  return (
    <ConfirmCtx.Provider value={open}>
      {children}
      <AnimatePresence>
        {ask && (
          <motion.div className="fixed inset-0 z-[95] flex items-end justify-center bg-black/50 p-4 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => close(false)}>
            <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
              <h3 className="text-xl font-semibold text-forest">{ask.title}</h3>
              {ask.text && <p className="mt-2 text-sm text-muted">{ask.text}</p>}
              <div className="mt-6 grid grid-cols-2 gap-3">
                <button onClick={() => close(false)} className="btn-outline">Cancel</button>
                <button onClick={() => close(true)} className="btn bg-red-700 text-white hover:bg-red-800">{ask.confirm ?? "Delete"}</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ConfirmCtx.Provider>
  );
}

/* Small bits -------------------------------------------------------- */
export function PageHead({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-semibold text-forest md:text-4xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export const Spinner = ({ className = "h-8 w-8" }: { className?: string }) => <span className={`inline-block animate-spin rounded-full border-[3px] border-brass border-t-transparent ${className}`} />;

export function Loading() {
  return <div className="flex justify-center py-24"><Spinner /></div>;
}

export function Empty({ icon, text, action }: { icon: string; text: string; action?: ReactNode }) {
  return (
    <div className="rounded-3xl border-2 border-dashed border-forest/15 bg-white/60 px-6 py-16 text-center">
      <Icon name={icon} className="mx-auto h-10 w-10 text-forest/30" />
      <p className="mt-3 text-muted">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

const tones: Record<string, string> = {
  available: "bg-emerald-100 text-emerald-800",
  reserved: "bg-amber-100 text-amber-800",
  sold: "bg-slate-200 text-slate-700",
  hidden: "bg-slate-100 text-slate-500",
  new: "bg-brass/20 text-brass-2",
  contacted: "bg-sky-100 text-sky-800",
  paid: "bg-emerald-100 text-emerald-800",
  completed: "bg-forest text-cream",
  cancelled: "bg-red-100 text-red-700",
  read: "bg-slate-100 text-slate-600",
  replied: "bg-emerald-100 text-emerald-800",
  approved: "bg-emerald-100 text-emerald-800",
  pending: "bg-amber-100 text-amber-800",
};
export function Pill({ v }: { v: string }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${tones[v] ?? "bg-slate-100 text-slate-600"}`}>{v}</span>;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl p-5 shadow-sm ring-1 ring-forest/5 md:p-6 ${/\bbg-/.test(className) ? "" : "bg-white"} ${className}`}>{children}</div>;
}

export function IconBtn({ icon, label, onClick, danger = false, disabled = false }: { icon: string; label: string; onClick: () => void; danger?: boolean; disabled?: boolean }) {
  return (
    <button type="button" title={label} aria-label={label} disabled={disabled} onClick={onClick} className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition disabled:opacity-30 ${danger ? "text-red-700 hover:bg-red-50" : "text-forest hover:bg-sand"}`}>
      <Icon name={icon} className="h-[18px] w-[18px]" />
    </button>
  );
}

export const fmtDate = (s?: string) =>
  s ? new Date(s).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { v: T; label: string; count?: number }[]; onChange: (v: T) => void }) {
  return (
    <div className="-mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-1">
      {options.map((o) => (
        <button key={o.v} onClick={() => onChange(o.v)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${value === o.v ? "bg-forest text-cream" : "bg-white text-forest ring-1 ring-forest/10 hover:bg-sand"}`}>
          {o.label}{o.count !== undefined && <span className="ml-1.5 opacity-60">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}
