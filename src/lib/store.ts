import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_SETTINGS } from "../config";
import { caravans as caravanSeed } from "../data/caravans";
import { gallery as gallerySeed, reviews as reviewSeed } from "../data/content";
import type { Settings, TableName, Tables } from "./types";

// Cloud database (Supabase). The publishable key is meant to be public: row level
// security in supabase/schema.sql decides what visitors and admins may do.
// Env vars override these defaults if you ever move to another project.
const URL_ = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || "https://zwbeooiunzylwyealwdy.supabase.co";
const KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || "sb_publishable_TbjcSAExDv7wlnmb7YtRjw_vYbDhwyG";

export const sb: SupabaseClient | null = URL_ && KEY ? createClient(URL_, KEY) : null;
export const MODE: "live" | "demo" = sb ? "live" : "demo";
/** Demo mode only: password for /admin when Supabase is not connected yet. */
export const DEMO_PASSWORD = "admin123";
const BUCKET = "media";

const sortBy = (table: TableName) => (table === "caravans" || table === "gallery" ? "sort" : "created_at");
const ascending = (table: TableName) => table === "caravans" || table === "gallery";

/* ------------------------------------------------------------------ */
/* Demo backend: IndexedDB in this browser only                        */
/* ------------------------------------------------------------------ */
const seeds: { [K in TableName]: Tables[K][] } = {
  caravans: caravanSeed,
  gallery: gallerySeed,
  reviews: reviewSeed,
  orders: [],
  enquiries: [],
};

let dbp: Promise<IDBDatabase> | null = null;
function idb() {
  dbp ??= new Promise((res, rej) => {
    const r = indexedDB.open("roamwell-demo", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}
async function kvGet<T>(key: string): Promise<T | undefined> {
  const db = await idb();
  return new Promise((res, rej) => {
    const r = db.transaction("kv").objectStore("kv").get(key);
    r.onsuccess = () => res(r.result as T | undefined);
    r.onerror = () => rej(r.error);
  });
}
async function kvSet(key: string, val: unknown) {
  const db = await idb();
  return new Promise<void>((res, rej) => {
    const t = db.transaction("kv", "readwrite");
    t.objectStore("kv").put(val, key);
    t.oncomplete = () => res();
    t.onerror = () => rej(t.error);
  });
}
async function demoRows<K extends TableName>(table: K): Promise<Tables[K][]> {
  const rows = await kvGet<Tables[K][]>(table);
  if (rows) return rows;
  const now = new Date().toISOString();
  const seeded = seeds[table].map((r) => ({ ...r, created_at: r.created_at ?? now })) as Tables[K][];
  await kvSet(table, seeded);
  return seeded;
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */
export async function list<K extends TableName>(table: K): Promise<Tables[K][]> {
  const key = sortBy(table);
  if (sb) {
    const { data, error } = await sb.from(table).select("*").order(key, { ascending: ascending(table) });
    if (error) throw error;
    return (data ?? []) as Tables[K][];
  }
  const rows = await demoRows(table);
  return [...rows].sort((a, b) => {
    const x = (a as Record<string, unknown>)[key] as string | number;
    const y = (b as Record<string, unknown>)[key] as string | number;
    return (x > y ? 1 : x < y ? -1 : 0) * (ascending(table) ? 1 : -1);
  });
}

/** Insert or update (admin). */
export async function save<K extends TableName>(table: K, row: Tables[K]): Promise<Tables[K]> {
  const r = { ...row, created_at: row.created_at ?? new Date().toISOString() };
  if (sb) {
    const { data, error } = await sb.from(table).upsert(r).select().single();
    if (error) throw error;
    return data as Tables[K];
  }
  const rows = await demoRows(table);
  const i = rows.findIndex((x) => x.id === r.id);
  if (i >= 0) rows[i] = r;
  else rows.push(r);
  await kvSet(table, rows);
  return r;
}

/** Save many rows at once (used for re-ordering). */
export async function saveMany<K extends TableName>(table: K, rowsIn: Tables[K][]) {
  if (sb) {
    const { error } = await sb.from(table).upsert(rowsIn);
    if (error) throw error;
    return;
  }
  const rows = await demoRows(table);
  for (const r of rowsIn) {
    const i = rows.findIndex((x) => x.id === r.id);
    if (i >= 0) rows[i] = r;
  }
  await kvSet(table, rows);
}

export async function remove(table: TableName, id: string) {
  if (sb) {
    const { error } = await sb.from(table).delete().eq("id", id);
    if (error) throw error;
    return;
  }
  const rows = await demoRows(table);
  await kvSet(table, rows.filter((x) => x.id !== id));
}

/** Insert from the public site (orders, enquiries, reviews). Visitors cannot read these back. */
export async function submit<K extends "orders" | "enquiries" | "reviews">(table: K, row: Tables[K]) {
  const r = { ...row, created_at: new Date().toISOString() };
  if (sb) {
    const { error } = await sb.from(table).insert(r);
    if (error) throw error;
    return;
  }
  const rows = await demoRows(table);
  rows.push(r as Tables[K]);
  await kvSet(table, rows);
}

/* Settings ----------------------------------------------------------- */
export async function getSettings(): Promise<Settings> {
  if (sb) {
    const { data } = await sb.from("settings").select("data").eq("id", "site").maybeSingle();
    return { ...DEFAULT_SETTINGS, ...((data?.data as Partial<Settings>) ?? {}) };
  }
  return { ...DEFAULT_SETTINGS, ...((await kvGet<Partial<Settings>>("settings")) ?? {}) };
}
export async function saveSettings(s: Settings) {
  if (sb) {
    const { error } = await sb.from("settings").upsert({ id: "site", data: s });
    if (error) throw error;
    return;
  }
  await kvSet("settings", s);
}

/* Images ------------------------------------------------------------- */
export async function uploadImage(blob: Blob): Promise<string> {
  if (sb) {
    const path = `uploads/${new Date().toISOString().slice(0, 10)}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
    const { error } = await sb.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
    if (error) throw error;
    return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res(fr.result as string);
    fr.onerror = () => rej(fr.error);
    fr.readAsDataURL(blob);
  });
}

/** Deletes a file we uploaded to storage. Bundled /images/... files are left alone. */
export async function deleteImage(url: string) {
  if (!sb) return;
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const i = url.indexOf(marker);
  if (i < 0) return;
  await sb.storage.from(BUCKET).remove([decodeURIComponent(url.slice(i + marker.length))]);
}

/* Auth --------------------------------------------------------------- */
const DEMO_KEY = "roamwell-demo-admin";
export async function currentUser(): Promise<string | null> {
  if (sb) {
    const { data } = await sb.auth.getSession();
    return data.session?.user.email ?? null;
  }
  try {
    return sessionStorage.getItem(DEMO_KEY);
  } catch {
    return null;
  }
}
export async function signIn(email: string, password: string) {
  if (sb) {
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return;
  }
  if (password !== DEMO_PASSWORD) throw new Error("Incorrect password");
  try {
    sessionStorage.setItem(DEMO_KEY, email || "demo@admin");
  } catch {
    /* ignore */
  }
}
export async function signOut() {
  if (sb) await sb.auth.signOut();
  try {
    sessionStorage.removeItem(DEMO_KEY);
  } catch {
    /* ignore */
  }
}
export async function changePassword(pw: string) {
  if (!sb) throw new Error("Connect Supabase to set a real password.");
  const { error } = await sb.auth.updateUser({ password: pw });
  if (error) throw error;
}
