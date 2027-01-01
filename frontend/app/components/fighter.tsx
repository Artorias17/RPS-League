/** One player's canvas and dizzy stars. The right one is mirrored. */
export default function Fighter({ side }: { side: "L" | "R" }) {
  return (
    <div
      data-el={`ref${side}`}
      className={`absolute bottom-0 z-2 h-[calc(56*var(--u))] w-[calc(64*var(--u))] ${side === "L" ? "left-0" : "right-0"}`}
    >
      <div
        className={`relative h-full w-full ${side === "R" ? "[transform:scaleX(-1)]" : ""}`}
      >
        <canvas data-el={`body${side}`} width={64} height={56} />
        <div
          data-el={`stars${side}`}
          className="invisible absolute top-[calc(4*var(--u))] left-[calc(5*var(--u))] h-[calc(16*var(--u))] w-[calc(40*var(--u))]"
        >
          <canvas width={40} height={16} />
        </div>
      </div>
    </div>
  );
}
