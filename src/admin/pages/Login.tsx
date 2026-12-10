import { useState } from "react";
import { motion } from "framer-motion";
import * as store from "../../lib/store";
import Icon from "../../components/Icon";

export default function Login({ onLogin }: { onLogin: (email: string) => void }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      await store.signIn(email.trim(), pw);
      onLogin((await store.currentUser()) ?? email);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Sign in failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-pine p-4">
      <img src="/images/ingleborough.jpg" alt="" className="kenburns absolute inset-0 h-full w-full object-cover opacity-40" />
      <div className="absolute inset-0 bg-gradient-to-br from-pine/90 to-pine/60" />
      <motion.form onSubmit={go} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="glass relative w-full max-w-sm rounded-[2rem] p-8">
        <img src="/favicon.svg" alt="" className="h-12 w-12" />
        <h1 className="mt-5 text-3xl font-semibold text-forest">Admin sign in</h1>
        <p className="mt-1 text-sm text-muted">Manage caravans, orders and more.</p>
        <label className="mt-6 block"><span className="label">Email</span><input type="email" autoComplete="username" required={store.MODE === "live"} value={email} onChange={(e) => setEmail(e.target.value)} className="field" /></label>
        <label className="mt-4 block"><span className="label">Password</span>
          <span className="relative block">
            <input type={show ? "text" : "password"} autoComplete="current-password" required value={pw} onChange={(e) => setPw(e.target.value)} className="field pr-12" />
            <button type="button" onClick={() => setShow(!show)} className="absolute top-1/2 right-3 -translate-y-1/2 text-muted" aria-label="Show password"><Icon name={show ? "eyeoff" : "eye"} className="h-5 w-5" /></button>
          </span>
        </label>
        {err && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{err}</p>}
        <button disabled={busy} className="btn-brass mt-6 w-full py-4">{busy ? "Signing in..." : "Sign In"}</button>
        {store.MODE === "demo" && <p className="mt-4 text-center text-xs text-muted">Demo mode: any email, password <strong>{store.DEMO_PASSWORD}</strong></p>}
      </motion.form>
    </div>
  );
}
