import React from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useFilterStore } from '../store/filterStore';
import { useTheme } from '../theme/ThemeProvider';

/** Free-text search over identity + note fields, shared across all views via the filter store. */
export function SearchBox() {
  const { tokens } = useTheme();
  const { searchQuery, setSearchQuery } = useFilterStore();
  const [focused, setFocused] = React.useState(false);

  return (
    <View style={styles.wrap}>
      {/* The native outline is replaced, never just removed: the box carries a
          visible 1.5px primary border while the input has focus, so keyboard
          users always see where they are. Border width is constant to avoid
          layout shift. */}
      <View
        style={[
          styles.box,
          { backgroundColor: tokens.surfaceContainerHigh, borderColor: focused ? tokens.primary : 'transparent' },
        ]}
      >
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Search name, company, email, notes…"
          placeholderTextColor={tokens.onSurfaceMuted}
          accessibilityLabel="Search contacts"
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          style={[
            styles.input,
            { color: tokens.onSurface },
            Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
          ]}
        />
        {searchQuery.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            hitSlop={10}
            onPress={() => setSearchQuery('')}
            style={styles.clear}
          >
            <Text style={[styles.clearGlyph, { color: tokens.onSurfaceMuted }]}>✕</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1.5,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    height: 38,
    fontSize: 13,
  },
  clear: {
    minWidth: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearGlyph: {
    fontSize: 13,
    fontWeight: '600',
  },
});
