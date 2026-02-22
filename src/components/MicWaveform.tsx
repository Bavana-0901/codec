type MicWaveformProps = {
  active?: boolean;
};

export default function MicWaveform({ active = false }: MicWaveformProps) {
  return (
    <div className="flex h-16 items-end gap-1">
      {Array.from({ length: 14 }).map((_, index) => (
        <div
          key={index}
          className={`w-1 rounded ${active ? "animate-pulse bg-indigo-400" : "bg-slate-600"}`}
          style={{ height: `${20 + ((index * 11) % 45)}px` }}
        />
      ))}
    </div>
  );
}
