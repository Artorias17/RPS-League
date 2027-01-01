/** The centred column under a page's top band. */
export default function PageBody({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[1040px] px-[clamp(12px,4vw,40px)] pt-9 pb-8">
      {children}
    </div>
  );
}
