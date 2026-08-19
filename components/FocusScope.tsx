import React, { useEffect, useRef, useState } from 'react';
import { Platform, View, type ViewProps } from 'react-native';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let scopeCounter = 0;

interface Props extends ViewProps {
  /** Called on Escape (web), in addition to RN Modal's own onRequestClose handling. */
  onEscape?: () => void;
}

/**
 * Web keyboard-accessibility wrapper for modal content. react-native-web's
 * Modal ships a focus bracket (initial focus + Tab containment), but it does
 * NOT restore focus to the triggering control when the modal closes — a
 * keyboard user is dropped at the top of the document. This scope adds:
 *   - focus restore to the previously focused element on unmount,
 *   - a Tab cycle fallback and Escape-to-close, harmless alongside RNW's own.
 * The scope's DOM node is resolved via nativeID (-> id attribute) rather than
 * the View ref, which is not guaranteed to be an HTMLElement.
 * Native platforms are untouched (RN modals already behave modally there).
 */
export function FocusScope({ onEscape, children, ...viewProps }: Props) {
  const [scopeId] = useState(() => `focus-scope-${++scopeCounter}`);
  const escapeRef = useRef(onEscape);
  useEffect(() => {
    escapeRef.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const container = document.getElementById(scopeId);
    if (!container) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const focusables = () =>
      Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => el.getClientRects().length > 0
      );

    // RNW's own bracket usually handles initial focus; cover the case it doesn't.
    if (!container.contains(document.activeElement)) focusables()[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        escapeRef.current?.();
        return;
      }
      if (event.key !== 'Tab') return;
      const els = focusables();
      if (els.length === 0) return;
      const first = els[0];
      const last = els[els.length - 1];
      const active = document.activeElement;
      const inside = active instanceof HTMLElement && container.contains(active);
      if (event.shiftKey && (!inside || active === first)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (!inside || active === last)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      previouslyFocused?.focus?.();
    };
  }, []);

  return (
    <View nativeID={scopeId} {...viewProps}>
      {children}
    </View>
  );
}
