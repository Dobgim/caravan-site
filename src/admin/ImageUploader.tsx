import { useRef, useState } from "react";
import { compressImage } from "../lib/image";
import { uploadImage } from "../lib/store";
import Icon from "../components/Icon";
import { IconBtn, Spinner, useToast } from "./ui";

/**
 * Pick photos from the phone gallery, take one with the camera, or drag files in on a computer.
 * Photos are resized in the browser, uploaded, and their URLs handed back.
 */
export default function ImageUploader({ images, onChange, multiple = true, label = "Add photos" }: { images: string[]; onChange: (imgs: string[]) => void; multiple?: boolean; label?: string }) {
  const pick = useRef<HTMLInputElement>(null);
  const cam = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const [drag, setDrag] = useState(false);
  const toast = useToast();

  const handle = async (files: FileList | File[] | null) => {
    const list = Array.from(files ?? []).filter((f) => f.type.startsWith("image/") || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name));
    if (!list.length) return;
    const todo = multiple ? list : list.slice(0, 1);
    setBusy((n) => n + todo.length);
    let current = multiple ? [...images] : [];
    for (const f of todo) {
      try {
        const blob = await compressImage(f);
        const url = await uploadImage(blob);
        current = [...current, url];
        onChange(current);
      } catch (e) {
        toast(e instanceof Error ? e.message : "Upload failed", "err");
      } finally {
        setBusy((n) => n - 1);
      }
    }
  };

  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= images.length) return;
    const n = [...images];
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };

  return (
    <div>
      {images.length > 0 && (
        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((src, i) => (
            <div key={src + i} className="overflow-hidden rounded-2xl bg-sand ring-1 ring-forest/10">
              <div className="relative aspect-[4/3]">
                <img src={src} alt="" className="h-full w-full object-cover" />
                {multiple && i === 0 && <span className="absolute top-2 left-2 rounded-full bg-brass px-2.5 py-0.5 text-[11px] font-bold text-pine">Cover</span>}
              </div>
              <div className="flex items-center justify-between bg-white px-1">
                {multiple ? (
                  <>
                    <IconBtn icon="left" label="Move left" onClick={() => move(i, -1)} disabled={i === 0} />
                    {i !== 0 ? <IconBtn icon="star" label="Make cover photo" onClick={() => onChange([src, ...images.filter((_, k) => k !== i)])} /> : <span className="w-10" />}
                    <IconBtn icon="right" label="Move right" onClick={() => move(i, 1)} disabled={i === images.length - 1} />
                  </>
                ) : <span />}
                <IconBtn icon="trash" label="Remove photo" danger onClick={() => onChange(images.filter((_, k) => k !== i))} />
              </div>
            </div>
          ))}
        </div>
      )}

      {(multiple || images.length === 0) && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files); }}
          className={`rounded-2xl border-2 border-dashed p-6 text-center transition ${drag ? "border-brass bg-brass/10" : "border-forest/20 bg-cream"}`}
        >
          {busy > 0 ? (
            <div className="flex flex-col items-center gap-3 py-2 text-sm text-muted"><Spinner className="h-7 w-7" /> Uploading {busy} photo{busy > 1 ? "s" : ""}...</div>
          ) : (
            <>
              <Icon name="image" className="mx-auto h-9 w-9 text-forest/40" />
              <p className="mt-2 text-sm text-muted">Choose from your phone or computer{multiple ? " (you can pick several)" : ""}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button type="button" onClick={() => pick.current?.click()} className="btn-forest"><Icon name="plus" className="h-4 w-4" /> {label}</button>
                <button type="button" onClick={() => cam.current?.click()} className="btn-outline sm:hidden"><Icon name="camera" className="h-4 w-4" /> Take Photo</button>
              </div>
            </>
          )}
          <input ref={pick} type="file" accept="image/*" multiple={multiple} hidden onChange={(e) => { handle(e.target.files); e.target.value = ""; }} />
          <input ref={cam} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { handle(e.target.files); e.target.value = ""; }} />
        </div>
      )}
    </div>
  );
}
