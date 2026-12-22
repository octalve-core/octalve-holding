"use client";

import {
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type DragEventHandler,
  type MouseEventHandler,
  type ReactNode,
} from "react";
import { lockPageScroll } from "@/lib/page-scroll-lock";

type SiteDialogProps = {
  label: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  closeOnBackdrop?: boolean;
  onContextMenu?: MouseEventHandler<HTMLDivElement>;
  onDragStart?: DragEventHandler<HTMLDivElement>;
};

/**
 * Mount only while open. showModal puts this in the browser's top layer,
 * above sticky headers and floating launchers, and makes the page inert.
 * The caller owns the open state and the visible close control.
 */
export default function SiteDialog({
  label,
  onClose,
  children,
  className = "",
  style,
  closeOnBackdrop = true,
  onContextMenu,
  onDragStart,
}: SiteDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pointerStartedOnBackdrop = useRef(false);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const trigger = document.activeElement;
    const release = lockPageScroll();
    try {
      dialog.showModal();
      dialog
        .querySelector<HTMLElement>("[data-modal-initial-focus]")
        ?.focus({ preventScroll: true });
    } catch (error) {
      release();
      throw error;
    }

    return () => {
      if (dialog.open) dialog.close();
      release();
      if (trigger instanceof HTMLElement && trigger.isConnected) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, []);

  function isBackdrop(target: EventTarget, overlay: HTMLElement) {
    // React events from a nested dialog also bubble through its parent.
    // Only the dialog owning this backdrop may dismiss itself.
    return (
      target instanceof HTMLElement &&
      target.closest("dialog") === dialogRef.current &&
      (target === overlay || target.hasAttribute("data-modal-backdrop"))
    );
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      aria-modal="true"
      className="octalve-site-dialog"
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
    >
      <div
        className={`relative h-full w-full ${className}`}
        style={style}
        onPointerDown={(event) => {
          pointerStartedOnBackdrop.current = isBackdrop(
            event.target,
            event.currentTarget,
          );
        }}
        onClick={(event) => {
          const startedOnBackdrop = pointerStartedOnBackdrop.current;
          pointerStartedOnBackdrop.current = false;
          if (
            closeOnBackdrop &&
            startedOnBackdrop &&
            isBackdrop(event.target, event.currentTarget)
          ) {
            onClose();
          }
        }}
        onContextMenu={onContextMenu}
        onDragStart={onDragStart}
      >
        {children}
      </div>
    </dialog>
  );
}
