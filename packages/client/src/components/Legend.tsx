export default function Legend() {
  return (
    <div
      className="fixed z-40 bottom-6 right-6 flex flex-col items-center gap-1 pointer-events-auto transition-opacity duration-200 opacity-60 hover:opacity-100"
    >
      <div
        style={{
          width: 120,
          height: 8,
          borderRadius: 4,
          background: 'linear-gradient(90deg, #1a1a2e, #16213e, #0f3460, #3B82F6, #8B5CF6, #D946EF, #F0ABFC)',
        }}
      />
      <div className="flex justify-between w-full">
        <span
          className="font-ui"
          style={{ fontSize: 9, color: 'rgba(255, 255, 255, 0.3)' }}
        >
          Low
        </span>
        <span
          className="font-ui"
          style={{ fontSize: 9, color: 'rgba(255, 255, 255, 0.3)' }}
        >
          High
        </span>
      </div>
    </div>
  );
}
