import { Link } from "react-router-dom";
import BgShell from "../components/BgShell";

export default function NotFound() {
  return (
    <BgShell image="/images/swaledale.jpg">
      <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 text-center text-white">
        <p className="font-display text-8xl text-brass">404</p>
        <h1 className="mt-4 text-3xl font-semibold">This road leads nowhere</h1>
        <Link to="/" className="btn-brass mt-8">Back to Home</Link>
      </div>
    </BgShell>
  );
}
