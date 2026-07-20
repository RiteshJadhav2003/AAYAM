import { Brain, Code2, ClipboardList, FileText } from "lucide-react";

const NODES = [
  { Icon: Brain, label: "Behavioral", angle: 0, color: "#A78BFA" },
  { Icon: Code2, label: "Technical", angle: 90, color: "#34E2C0" },
  { Icon: ClipboardList, label: "Coding", angle: 180, color: "#F0ABFC" },
  { Icon: FileText, label: "Assignments", angle: 270, color: "#FDBA74" },
];

export default function OrbitMark({ size = 360 }) {
  const radius = size * 0.36;
  const center = size / 2;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      {/* ambient glow */}
      <div className="absolute inset-0 rounded-full bg-violet-600/20 blur-3xl animate-drift" />

      <svg width={size} height={size} className="relative">
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeDasharray="2 8"
          strokeWidth="1"
        />
        {NODES.map((n, i) => {
          const rad = (n.angle * Math.PI) / 180;
          const x2 = center + radius * Math.cos(rad);
          const y2 = center + radius * Math.sin(rad);
          return (
            <line
              key={i}
              x1={center}
              y1={center}
              x2={x2}
              y2={y2}
              stroke="rgba(167,139,250,0.25)"
              strokeWidth="1"
            />
          );
        })}
      </svg>

      {/* center mark */}
      <div
        className="absolute flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-violet-700 shadow-glow animate-floaty"
        style={{
          width: size * 0.22,
          height: size * 0.22,
          left: center - (size * 0.22) / 2,
          top: center - (size * 0.22) / 2,
        }}
      >
        <span className="font-display font-bold text-white text-lg tracking-tight">
          A
        </span>
      </div>

      {NODES.map((n, i) => {
        const rad = (n.angle * Math.PI) / 180;
        const x = center + radius * Math.cos(rad);
        const y = center + radius * Math.sin(rad);
        const s = size * 0.15;
        return (
          <div
            key={i}
            className="absolute flex flex-col items-center gap-1.5 animate-floaty"
            style={{
              left: x - s / 2,
              top: y - s / 2,
              width: s,
              animationDelay: `${i * 0.7}s`,
            }}
          >
            <div
              className="flex items-center justify-center rounded-xl backdrop-blur-md border border-white/10"
              style={{
                width: s,
                height: s,
                background: `${n.color}1A`,
              }}
            >
              <n.Icon size={s * 0.45} color={n.color} strokeWidth={1.8} />
            </div>
            <span className="text-[10px] font-medium text-white/50 whitespace-nowrap">
              {n.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
