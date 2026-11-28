import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors } from '@/theme/colors';

type ItemPhotoProps = {
  uri: string;
  protectedMode?: boolean;
  variant?: 'thumb' | 'detail';
  accessibilityLabel?: string;
  onError?: () => void;
  style?: StyleProp<ViewStyle>;
};

// Combina blur pesado no Image com dessaturação + contraste comprimido (ColorMatrix no Android,
// SwiftUI/CSS quando ativo) e véu neutro opaco para impedir leitura de forma ou cor do objeto.
const protectedImageFilter: Pick<ImageStyle, 'filter'> = {
  filter:
    Platform.OS === 'web'
      ? 'grayscale(1) contrast(0.22) brightness(1.08)'
      : [{ grayscale: 1 }, { contrast: 0.22 }, { brightness: 1.08 }],
};

export function ItemPhoto({
  uri,
  protectedMode = false,
  variant = 'thumb',
  accessibilityLabel = 'Foto do objeto',
  onError,
  style,
}: ItemPhotoProps) {
  const isDetail = variant === 'detail';

  return (
    <View style={[styles.frame, style]}>
      <Image
        source={{ uri }}
        resizeMode="cover"
        blurRadius={protectedMode ? 60 : 0}
        onError={onError}
        accessibilityLabel={
          protectedMode
            ? `${accessibilityLabel} protegida contra fraudes`
            : accessibilityLabel
        }
        style={[StyleSheet.absoluteFill, styles.fill, protectedMode && protectedImageFilter]}
      />

      {protectedMode ? (
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            styles.scrim,
            Platform.OS === 'ios' ? styles.scrimStrong : styles.scrimMedium,
          ]}
        >
          {isDetail ? (
            <View style={styles.detailShield}>
              <View style={styles.detailShieldIcon}>
                <MaterialCommunityIcons
                  name="shield-lock-outline"
                  size={20}
                  color={colors.navy}
                />
              </View>
              <Text style={styles.detailShieldTitle}>Foto protegida contra fraudes</Text>
              <Text style={styles.detailShieldCopy}>
                Desfocada e sem cor para evitar que terceiros copiem detalhes ou a cor do item.
              </Text>
            </View>
          ) : (
            <View style={styles.thumbShield}>
              <MaterialCommunityIcons
                name="shield-lock-outline"
                size={16}
                color={colors.navy}
              />
            </View>
          )}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
    backgroundColor: '#DCE2EC',
  },
  fill: {
    width: '100%',
    height: '100%',
  },
  scrim: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  scrimMedium: {
    backgroundColor: 'rgba(225, 231, 240, 0.78)',
  },
  scrimStrong: {
    backgroundColor: 'rgba(225, 231, 240, 0.94)',
  },
  thumbShield: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 253, 249, 0.92)',
    borderWidth: 1,
    borderColor: colors.line,
  },
  detailShield: {
    maxWidth: 268,
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 253, 249, 0.94)',
    borderWidth: 1,
    borderColor: colors.line,
  },
  detailShieldIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.blueSoft,
    marginBottom: 8,
  },
  detailShieldTitle: {
    color: colors.navyDeep,
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
  detailShieldCopy: {
    color: colors.body,
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: 4,
  },
});
