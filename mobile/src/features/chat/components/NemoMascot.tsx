import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../theme/colors';

type MascotMood = 'happy' | 'thinking' | 'listening' | 'celebrating' | 'calm';
type Props = { mood?: MascotMood; size?: 'small' | 'medium' | 'large'; message?: string };

const faces: Record<MascotMood, string> = {
  happy: '🌱', thinking: '🤔', listening: '👂', celebrating: '🌿', calm: '🍃',
};

/** Reusable friendly Nemo companion marker. Replace the emoji artwork with a custom Lottie asset later. */
export default function NemoMascot({ mood = 'happy', size = 'medium', message }: Props) {
  const dimension = size === 'large' ? 104 : size === 'small' ? 38 : 58;
  const fontSize = size === 'large' ? 48 : size === 'small' ? 19 : 28;
  return (
    <View style={styles.wrap}>
      <View style={[styles.orbit, { width: dimension, height: dimension, borderRadius: dimension / 2 }]}>
        <View style={[styles.face, { width: dimension - 9, height: dimension - 9, borderRadius: (dimension - 9) / 2 }]}>
          <Text style={{ fontSize }}>{faces[mood]}</Text>
        </View>
      </View>
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  orbit: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#DCEFE8', borderWidth: 1, borderColor: '#C6E4D9' },
  face: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#EFF8F3' },
  message: { color: colors.textSecondary, fontSize: 12, lineHeight: 17, textAlign: 'center', marginTop: 9 },
});
