import Icon from "./Icon";

export default function Stars({ n, className = "h-4 w-4" }: { n: number; className?: string }) {
  return (
    <div className="flex gap-0.5 text-brass" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Icon key={i} name="star" fill={i < n} className={`${className} ${i < n ? "" : "opacity-30"}`} />
      ))}
    </div>
  );
}
