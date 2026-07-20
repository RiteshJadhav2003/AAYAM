import OrbitMark from "./OrbitMark";

export default function AuthShell({ eyebrow, title, subtitle, children }) {
  return (
    <div className="min-h-screen w-full bg-ink flex">
      {/* Left brand panel */}
      <div className="hidden lg:flex lg:w-1/2 relative items-center justify-center overflow-hidden border-r border-white/5">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-violet-700/30 blur-3xl animate-drift" />
        <div
          className="absolute -bottom-32 -right-10 w-80 h-80 rounded-full bg-mint/10 blur-3xl animate-drift"
          style={{ animationDelay: "3s" }}
        />

        <div className="relative z-10 flex flex-col items-center px-12 text-center">
          <OrbitMark size={380} />
          <h1 className="mt-6 font-display text-3xl font-bold text-white tracking-tight">
            AAYAM
          </h1>
          <p className="mt-2 text-sm text-white/40 max-w-xs leading-relaxed">
            Automated Student Intelligence, Growth &amp; Success Platform
          </p>
          <div className="mt-10 flex items-center gap-6 text-[11px] uppercase tracking-[0.2em] text-white/30">
            <span>Behavioral</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span>Technical</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span>Coding</span>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12 relative">
        <div className="absolute inset-0 lg:hidden bg-[radial-gradient(circle_at_top,rgba(139,92,246,0.18),transparent_60%)]" />
        <div className="relative w-full max-w-sm">
          <div className="lg:hidden flex flex-col items-center mb-8">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center shadow-glow">
              <span className="font-display font-bold text-white">A</span>
            </div>
            <h1 className="mt-3 font-display text-xl font-bold text-white">AAYAM</h1>
          </div>

          <p className="text-[11px] font-semibold tracking-[0.25em] text-violet-400 uppercase mb-2">
            {eyebrow}
          </p>
          <h2 className="font-display text-2xl font-semibold text-white">{title}</h2>
          <p className="mt-1.5 text-sm text-white/40 mb-8">{subtitle}</p>

          {children}
        </div>
      </div>
    </div>
  );
}
