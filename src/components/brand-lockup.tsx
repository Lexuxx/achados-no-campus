import { Image, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';

export function BrandLockup({ compact = false }: { compact?: boolean }) {
  const size = compact ? 40 : 48;

  return (
    <View style={styles.row}>
      <Image
        source={require('../../assets/brand-logo.png')}
        resizeMode="contain"
        style={{ width: size, height: size }}
        accessibilityLabel="Logo Achados no Campus"
      />
      <View style={styles.wordmark}>
        <Text style={[styles.name, compact && styles.nameCompact]}>Achados</Text>
        <Text style={styles.subtitle}>NO CAMPUS</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  wordmark: { justifyContent: 'center' },
  name: { color: colors.navy, fontSize: 18, fontWeight: '800', letterSpacing: -0.6 },
  nameCompact: { fontSize: 16 },
  subtitle: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.9,
    marginTop: -1,
  },
});
