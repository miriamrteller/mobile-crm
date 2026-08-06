import React from 'react';
import { GestureResponderEvent, PanResponder, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

interface Props {
  letters: string[];
  activeLetter: string | null;
  onSelect: (letter: string) => void;
}

/** Fixed A-Z rail. Tap or drag vertically to jump to a section; a11y-navigable one letter at a time. */
export function AlphabetIndexRail({ letters, activeLetter, onSelect }: Props) {
  const { tokens } = useTheme();
  const railRef = React.useRef<View>(null);
  const layoutRef = React.useRef({ y: 0, height: 1 });

  const letterAt = (pageY: number): string | null => {
    const { y, height } = layoutRef.current;
    const ratio = (pageY - y) / height;
    const index = Math.min(letters.length - 1, Math.max(0, Math.floor(ratio * letters.length)));
    return letters[index] ?? null;
  };

  const panResponder = React.useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e: GestureResponderEvent) => {
        const letter = letterAt(e.nativeEvent.pageY);
        if (letter) onSelect(letter);
      },
      onPanResponderMove: (e: GestureResponderEvent) => {
        const letter = letterAt(e.nativeEvent.pageY);
        if (letter) onSelect(letter);
      },
    })
  ).current;

  return (
    <View
      ref={railRef}
      accessibilityRole="adjustable"
      accessibilityLabel="Alphabet index"
      accessibilityValue={{ text: activeLetter ?? undefined }}
      onAccessibilityAction={(event) => {
        if (!activeLetter) return;
        const idx = letters.indexOf(activeLetter);
        if (event.nativeEvent.actionName === 'increment' && idx < letters.length - 1) onSelect(letters[idx + 1]);
        if (event.nativeEvent.actionName === 'decrement' && idx > 0) onSelect(letters[idx - 1]);
      }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onLayout={(e) => {
        layoutRef.current = { y: e.nativeEvent.layout.y, height: e.nativeEvent.layout.height };
        railRef.current?.measure((_x, _y, _w, _h, pageX, pageY) => {
          layoutRef.current.y = pageY;
        });
      }}
      style={styles.rail}
      {...panResponder.panHandlers}
    >
      {letters.map((letter) => (
        <Text
          key={letter}
          style={[
            styles.letter,
            { color: letter === activeLetter ? tokens.primary : tokens.onSurfaceMuted, fontWeight: letter === activeLetter ? '700' : '500' },
          ]}
        >
          {letter}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  rail: {
    width: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
  },
  letter: {
    fontSize: 10,
    lineHeight: 13,
  },
});
