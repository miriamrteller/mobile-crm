import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { COLUMN_BY_KEY } from '../lib/tableColumns';
import { useColumnStore } from '../store/columnStore';
import { useTheme } from '../theme/ThemeProvider';
import { FocusScope } from './FocusScope';
import { Sheet } from './Sheet';

interface Props {
  visible: boolean;
  onClose: () => void;
}

/** Show/hide and reorder the table's data columns. The Name column is the frozen anchor and isn't listed; the action column stays pinned last. */
export function ColumnManagerSheet({ visible, onClose }: Props) {
  const { tokens } = useTheme();
  const { prefs, move, toggleHidden, resetColumns } = useColumnStore();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        accessibilityLabel="Close column settings"
        accessibilityRole="button"
        style={[styles.backdrop, { backgroundColor: tokens.scrim, opacity: 0.4 }]}
        onPress={onClose}
      />
      <FocusScope onEscape={onClose} style={styles.sheetContainer}>
        <Sheet variant="filter">
          <View style={styles.titleRow}>
            <Text accessibilityRole="header" style={[styles.title, { color: tokens.onSurface }]}>
              Columns
            </Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Reset columns to default" onPress={resetColumns} hitSlop={8}>
              <Text style={[styles.reset, { color: tokens.primary }]}>Reset</Text>
            </Pressable>
          </View>
          <Text style={[styles.pinnedNote, { color: tokens.onSurfaceMuted }]}>Name stays pinned as the first column.</Text>

          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            {prefs.order.map((key, index) => {
              const column = COLUMN_BY_KEY[key];
              if (!column) return null;
              const isHidden = prefs.hidden.includes(key);
              return (
                <View key={key} style={[styles.row, { borderBottomColor: tokens.outlineVariant }]}>
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: !isHidden }}
                    accessibilityLabel={`${isHidden ? 'Show' : 'Hide'} ${column.header} column`}
                    onPress={() => toggleHidden(key)}
                    hitSlop={8}
                    style={styles.visibilityTarget}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        { borderColor: tokens.outlineVariant },
                        !isHidden && { backgroundColor: tokens.primary, borderColor: tokens.primary },
                      ]}
                    >
                      {!isHidden && <Text style={[styles.checkmark, { color: tokens.onPrimary }]}>✓</Text>}
                    </View>
                    <Text style={[styles.label, { color: isHidden ? tokens.onSurfaceMuted : tokens.onSurface }]} numberOfLines={1}>
                      {column.header}
                    </Text>
                  </Pressable>
                  <View style={styles.moveButtons}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Move ${column.header} up`}
                      accessibilityState={{ disabled: index === 0 }}
                      disabled={index === 0}
                      onPress={() => move(key, 'up')}
                      hitSlop={6}
                      style={[styles.moveButton, { borderColor: tokens.outlineVariant }, index === 0 && styles.moveDisabled]}
                    >
                      <Text style={[styles.moveGlyph, { color: tokens.onSurfaceVariant }]}>↑</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Move ${column.header} down`}
                      accessibilityState={{ disabled: index === prefs.order.length - 1 }}
                      disabled={index === prefs.order.length - 1}
                      onPress={() => move(key, 'down')}
                      hitSlop={6}
                      style={[styles.moveButton, { borderColor: tokens.outlineVariant }, index === prefs.order.length - 1 && styles.moveDisabled]}
                    >
                      <Text style={[styles.moveGlyph, { color: tokens.onSurfaceVariant }]}>↓</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </ScrollView>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Done"
            onPress={onClose}
            style={({ pressed }) => [styles.done, { backgroundColor: tokens.primary }, pressed && { opacity: 0.9 }]}
          >
            <Text style={[styles.doneLabel, { color: tokens.onPrimary }]}>Done</Text>
          </Pressable>
        </Sheet>
      </FocusScope>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1 },
  sheetContainer: { maxHeight: '85%' },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontSize: 22, fontWeight: '700' },
  reset: { fontSize: 14, fontWeight: '500' },
  pinnedNote: { fontSize: 11 },
  list: { maxHeight: 380 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  visibilityTarget: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 48,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: { fontSize: 12, fontWeight: '700' },
  label: { fontSize: 14, flexShrink: 1 },
  moveButtons: { flexDirection: 'row', gap: 6 },
  moveButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moveDisabled: { opacity: 0.35 },
  moveGlyph: { fontSize: 15, fontWeight: '600' },
  done: {
    height: 47,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneLabel: { fontSize: 15, fontWeight: '600' },
});
