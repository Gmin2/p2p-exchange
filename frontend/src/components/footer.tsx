const oliveDim = "#4a5340";

// ─── Custom social icons ─────────────────────────────────────────

function GitHubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

function TwitterIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function DiscordIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.947 2.418-2.157 2.418z" />
    </svg>
  );
}

function StacksIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M14.05 10.13a.43.43 0 00.05-.38.44.44 0 00-.05-.17l-1.93-3.04a.44.44 0 00-.37-.2h-.87a.44.44 0 00-.37.2L8.58 9.58a.44.44 0 000 .55l.05.07H6.5a.44.44 0 00-.44.44v.67c0 .24.2.44.44.44h11c.24 0 .44-.2.44-.44v-.67a.44.44 0 00-.44-.44h-2.13l.05-.07zM11.55 14.15l-1.93 3.04a.44.44 0 00.37.64h.87c.15 0 .3-.08.37-.2l1.93-3.04a.44.44 0 00-.05-.55.44.44 0 00-.32-.13h-2.13l.05.07-.05.1-.05.07zM6.5 13.27a.44.44 0 00-.44.44v.67c0 .24.2.44.44.44h11c.24 0 .44-.2.44-.44v-.67a.44.44 0 00-.44-.44H15.42l.05.07a.43.43 0 01.05.38.44.44 0 01-.05.17l-1.93 3.04a.44.44 0 01-.37.2h-.87a.44.44 0 01-.37-.2l-1.93-3.04a.44.44 0 010-.55l.05-.07H6.5z" />
    </svg>
  );
}

// ─── Footer ──────────────────────────────────────────────────────

const Footer = () => {
  return (
    <footer
      className="relative overflow-hidden border-t px-6 pb-16 pt-16 md:px-10"
      style={{ backgroundColor: "var(--color-surface)", borderColor: oliveDim + "30", fontFamily: "var(--font-mono)" }}
    >
      {/* Giant PERPSTACKS watermark */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex select-none justify-center">
        <span
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(4rem, 14vw, 12rem)",
            lineHeight: 1,
            letterSpacing: "-0.04em",
            color: oliveDim + "18",
            marginBottom: "-0.15em",
          }}
        >
          PERPSTACKS
        </span>
      </div>

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Social icons */}
        <div className="flex items-center justify-center gap-5">
          {[
            { icon: GitHubIcon, label: "GitHub" },
            { icon: TwitterIcon, label: "Twitter" },
            { icon: DiscordIcon, label: "Discord" },
            { icon: StacksIcon, label: "Stacks" },
          ].map(({ icon: Icon, label }) => (
            <a
              key={label}
              href="#"
              aria-label={label}
              className="flex h-9 w-9 items-center justify-center rounded-lg transition-colors duration-150"
              style={{ color: "var(--color-olive)", backgroundColor: "#7d8b6920" }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "var(--color-brand)";
                e.currentTarget.style.backgroundColor = "#FC643220";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "var(--color-olive)";
                e.currentTarget.style.backgroundColor = "#7d8b6920";
              }}
            >
              <Icon />
            </a>
          ))}
        </div>

        {/* Links row */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
          {["Trade", "Vault", "Liquidate", "Docs", "Architecture", "FAQ"].map((item) => (
            <a
              key={item}
              href="#"
              className="text-[10px] font-medium uppercase tracking-[0.2em] transition-colors duration-150 hover:text-[#FC6432]"
              style={{ color: "var(--color-olive)" }}
            >
              {item}
            </a>
          ))}
        </div>

        {/* Bottom bar */}
        <div
          className="mt-8 flex flex-col items-center justify-between gap-3 border-t pt-6 md:flex-row"
          style={{ borderColor: oliveDim + "20" }}
        >
          <p className="text-[10px] uppercase tracking-wider" style={{ color: oliveDim + "80" }}>
            Built on Stacks &middot; Settled on Bitcoin
          </p>
          <p className="text-[10px]" style={{ color: oliveDim + "60" }}>
            &copy; 2026 PerpStacks
          </p>
        </div>
      </div>
    </footer>
  );
};

export { Footer };
