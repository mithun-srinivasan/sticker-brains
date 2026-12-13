import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "./Kolam";

export function Modal({ label, onClose, children, wide }: {
  label: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    ref.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
  }, []);
  return (
    <dialog
      ref={ref}
      className={`modal${wide ? " modal-wide" : ""}`}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="sheet">
        <button className="close" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        {children}
      </div>
    </dialog>
  );
}
