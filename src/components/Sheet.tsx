import { useEffect, type ReactNode } from "react";

/** Bottom sheet on phones, centred dialog from 768 px. Closes on Escape or a tap outside. */
export function Sheet({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 md:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="anim-sheet w-full max-w-md rounded-t-[28px] bg-surface-raised p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[var(--shadow-raised)] md:rounded-[28px] md:pb-6"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line md:hidden" aria-hidden />
        <h2 className="t-section">{title}</h2>
        {children}
      </div>
    </div>
  );
}
