/** Two lines that morph into an X (CSS transform; see `.menu-icon` in globals.css). */
export function MenuIcon({ open }: { open: boolean }) {
  return (
    <span className="menu-icon" data-open={open} aria-hidden="true">
      <span />
      <span />
    </span>
  );
}
