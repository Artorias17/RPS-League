/** Colour swatches with their names. */
export default function Legend({
  items,
  className = "",
}: {
  items: readonly { label: string; color: string }[];
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap font-bold ${className}`}>
      {items.map((x) => (
        <div key={x.color} className="flex items-center gap-2">
          <div
            className="size-4 rounded-[5px]"
            style={{ background: x.color }}
          />
          {x.label}
        </div>
      ))}
    </div>
  );
}
