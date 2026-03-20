import { useLocation, useNavigate } from "react-router-dom";

const oliveDim = "#4a5340";

const navItems = [
  { path: "/dashboard", label: "Dashboard", icon: DashboardIcon },
  { path: "/trade", label: "Trade", icon: TradeIcon },
  { path: "/vault", label: "Vault", icon: VaultIcon },
  { path: "/liquidate", label: "Liquidate", icon: LiquidateIcon },
  { path: "/docs", label: "Docs", icon: DocsIcon },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div
      className="flex h-full w-12 shrink-0 flex-col items-center border-r py-3"
      style={{ borderColor: oliveDim + "30", backgroundColor: oliveDim + "08" }}
    >
      {/* Logo */}
      <button
        onClick={() => navigate("/")}
        className="mb-4 flex h-7 w-7 items-center justify-center rounded-md transition-colors"
        style={{ backgroundColor: "var(--color-brand)" }}
      >
        <span className="text-[10px] font-bold" style={{ color: "var(--color-surface)", fontFamily: "var(--font-display)" }}>P</span>
      </button>

      {/* Divider */}
      <div className="mb-3 h-px w-5" style={{ backgroundColor: oliveDim + "30" }} />

      {/* Nav icons */}
      <div className="flex flex-1 flex-col items-center gap-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="group relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors"
              style={{
                color: isActive ? "var(--color-brand)" : "var(--color-olive-dim)",
                backgroundColor: isActive ? "var(--color-brand)" + "15" : "transparent",
              }}
              title={item.label}
            >
              <item.icon />
              {/* Tooltip */}
              <span
                className="pointer-events-none absolute left-full ml-2 hidden whitespace-nowrap rounded px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider group-hover:block"
                style={{ backgroundColor: "var(--color-surface)", color: "var(--color-olive)", border: `1px solid ${oliveDim}40` }}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Wallet at bottom */}
      <button
        className="flex h-9 w-9 items-center justify-center rounded-lg transition-colors"
        style={{ color: "var(--color-olive-dim)" }}
        title="Connect Wallet"
      >
        <WalletIcon />
      </button>
    </div>
  );
}

// ─── Slim icons (14px) ───────────────────────────────────────────

function TradeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path d="M2 12L6 4L9 8L14 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11 2H14V5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function VaultIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <rect x="1.5" y="3" width="13" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function LiquidateIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path d="M8 1L3 9H7.5L6.5 15L13 7H8.5L10 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DashboardIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="9" y="1" width="6" height="3" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="9" y="6" width="6" height="9" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="1" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function DocsIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path d="M3 2H10L13 5V14H3V2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M5.5 8H10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M5.5 10.5H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function WalletIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="3.5" width="14" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M1 6.5H15" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="9.5" r="1" fill="currentColor" />
    </svg>
  );
}
