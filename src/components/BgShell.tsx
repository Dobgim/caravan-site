import type { ReactNode } from "react";

/** Full-page fixed background photo with a dark wash - used on basket, checkout and confirmation pages. */
export default function BgShell({ image, children }: { image: string; children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-pine">
      <div className="fixed inset-0">
        <img src={image} alt="" className="kenburns h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-pine/90 via-pine/75 to-pine/60" />
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}
