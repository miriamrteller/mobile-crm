import React from 'react';
import { GestureResponderEvent, StyleSheet, Text, View } from 'react-native';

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

  // The View responder props below are the raw system PanResponder wraps; using
  // them directly keeps every handler closing over current props (no stale
  // gestures) and keeps ref reads inside event handlers, where they belong.
  const handleTouch = (e: GestureResponderEvent) => {
    const { y, height } = layoutRef.current;
    const ratio = (e.nativeEvent.pageY - y) / height;
    const index = Math.min(letters.length - 1, Math.max(0, Math.floor(ratio * letters.length)));
    const letter = letters[index] ?? null;
    if (letter) onSelect(letter);
  };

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
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderGrant={handleTouch}
      onResponderMove={handleTouch}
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
