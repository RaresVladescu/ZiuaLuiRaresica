import { categoryMeta, type MissionCategory } from "@/lib/categories";

export function CategoryBadge({
  category,
  short = false,
  className,
}: {
  category: MissionCategory;
  short?: boolean;
  className?: string;
}) {
  const meta = categoryMeta(category);

  return (
    <span
      className={`chip ${className ?? ""}`}
      style={{
        color: meta.color,
        borderColor: `${meta.color}33`,
        backgroundColor: `${meta.color}12`,
      }}
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full"
        style={{ backgroundColor: meta.color }}
      />
      {short ? meta.short : meta.label}
    </span>
  );
}
