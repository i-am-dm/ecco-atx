export default function Vignette() {
  return (
    <div
      className="fixed inset-0 z-[5] pointer-events-none"
      style={{
        background:
          'radial-gradient(ellipse at center, transparent 50%, rgba(10, 14, 23, 0.6) 100%)',
      }}
    />
  );
}
