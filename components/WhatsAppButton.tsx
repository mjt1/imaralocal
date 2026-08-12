// Reusable WhatsApp call-to-action. Renders as an anchor so it works as a
// normal link (long-press to copy, opens native app on mobile).

function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.5 14.4c-.3-.2-1.7-.8-1.9-.9-.3-.1-.5-.2-.7.2-.2.3-.7.9-.9 1.1-.2.2-.3.2-.6.1-.3-.2-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5 4.5.7.3 1.3.5 1.7.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.3.2-.7.2-1.2.2-1.3-.1-.2-.3-.2-.6-.4zM12 2a10 10 0 0 0-8.6 15l-1.3 4.8 4.9-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-2.9.8.8-2.8-.2-.3A8.2 8.2 0 1 1 12 20.2z" />
    </svg>
  );
}

export default function WhatsAppButton({
  href,
  children,
  onClick,
  size = "md",
}: {
  href?: string;
  children: React.ReactNode;
  onClick?: () => void;
  size?: "sm" | "md";
}) {
  const sizing = size === "sm" ? "px-3 py-2 text-sm" : "px-4 py-3 text-base";
  const classes = `inline-flex w-full items-center justify-center gap-2 rounded-xl bg-whatsapp font-semibold text-white shadow-sm transition active:scale-[0.98] hover:bg-whatsapp-dark ${sizing}`;

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        className={classes}
      >
        <WhatsAppIcon />
        {children}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className={classes}>
      <WhatsAppIcon />
      {children}
    </button>
  );
}
