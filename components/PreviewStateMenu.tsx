import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { PHONE_FRAME_MAX_WIDTH } from '../theme/layout';
import { useTheme } from '../theme/ThemeProvider';

export type PreviewState = 'auto' | 'loading' | 'error' | 'empty';

const OPTIONS: { key: PreviewState; label: string }[] = [
  { key: 'auto', label: 'Live' },
  { key: 'loading', label: 'Loading' },
  { key: 'error', label: 'Error' },
  { key: 'empty', label: 'Empty' },
];

/** Dev-only affordance so every list state is reachable for review without a real backend. A tiny dropdown next to Filters — doesn't compete with screen content for space. */
export function PreviewStateMenu({ value, onChange }: { value: PreviewState; onChange: (v: PreviewState) => void }) {
  const { tokens } = useTheme();
  const [open, setOpen] = useState(false);
  const current = OPTIONS.find((o) => o.key === value) ?? OPTIONS[0];

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Preview state: ${current.label}. Opens a menu to change it.`}
        hitSlop={8}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.trigger, { borderColor: tokens.outlineVariant }, pressed && { opacity: 0.8 }]}
      >
        <View style={[styles.dot, { backgroundColor: value === 'auto' ? tokens.success : tokens.warning }]} />
        <Text style={[styles.triggerLabel, { color: tokens.onSurfaceVariant }]}>{current.label}</Text>
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} accessibilityLabel="Close" accessibilityRole="button" onPress={() => setOpen(false)} />
        {/* Anchor the dropdown inside the web demo's phone frame, not the viewport edge. */}
        <View pointerEvents="box-none" style={styles.frameAnchor}>
        <View style={styles.menuWrap}>
          <View
            accessibilityRole="radiogroup"
            style={[styles.menu, { backgroundColor: tokens.surfaceContainerLowest, borderColor: tokens.outlineVariant }]}
          >
            {OPTIONS.map((option) => {
              const selected = option.key === value;
              return (
                <Pressable
                  key={option.key}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`Preview state: ${option.label}`}
                  onPress={() => {
                    onChange(option.key);
                    setOpen(false);
                  }}
                  style={({ pressed }) => [styles.menuItem, pressed && { backgroundColor: tokens.surfaceContainerHigh }]}
                >
                  <Text style={[styles.menuItemLabel, { color: selected ? tokens.primary : tokens.onSurface }]}>{option.label}</Text>
                  {selected && <Text style={{ color: tokens.primary }}>{'✓'}</Text>}
                </Pressable>
              );
            })}
          </View>
        </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 32,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  triggerLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  frameAnchor: {
    ...StyleSheet.absoluteFill,
    alignSelf: 'center',
    width: '100%',
    maxWidth: PHONE_FRAME_MAX_WIDTH,
  },
  menuWrap: {
    position: 'absolute',
    top: 48,
    right: 16,
    alignItems: 'flex-end',
  },
  menu: {
    minWidth: 140,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 40,
    paddingHorizontal: 12,
  },
  menuItemLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
});
