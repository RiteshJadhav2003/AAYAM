export default function Field({ icon: Icon, error, ...props }) {
  return (
    <div>
      <div className="field flex items-center gap-2.5 rounded-xl px-3.5 py-3 transition-all">
        {Icon && <Icon size={17} className="text-white/35 shrink-0" />}
        <input
          {...props}
          className="bg-transparent outline-none border-none w-full text-sm text-white placeholder:text-white/25"
        />
      </div>
      {error && <p className="mt-1.5 text-xs text-rose-400">{error}</p>}
    </div>
  );
}
