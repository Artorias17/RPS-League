/** Shown while the stream is connected. */
export default function LiveBadge() {
  return (
    <div className="inline-flex min-h-11 items-center gap-3 rounded-full bg-white pr-5 pl-4 text-[17px] font-extrabold text-ink">
      <span className="size-3.5 animate-[livedot_1.3s_ease-out_infinite] rounded-full bg-live" />
      Live
    </div>
  );
}
