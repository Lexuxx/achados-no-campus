import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState, type ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme/colors';
import type { ItemCategory } from '@/types/item';
import { ItemPhoto } from './item-photo';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

const categoryArtwork: Record<ItemCategory, { icon: IconName; ink: string; paper: string }> = {
  Eletrônicos: { icon: 'headphones', ink: colors.navy, paper: colors.blueSoft },
  Acessórios: { icon: 'wallet-outline', ink: '#7A5B1F', paper: colors.goldSoft },
  Chaves: { icon: 'key-outline', ink: '#168B7D', paper: colors.tealSoft },
  'Material de estudo': {
    icon: 'book-open-page-variant-outline',
    ink: colors.navy,
    paper: colors.blueSoft,
  },
  Garrafas: { icon: 'cup-water', ink: '#168B7D', paper: colors.tealSoft },
  Outros: { icon: 'package-variant-closed', ink: colors.navy, paper: colors.blueSoft },
};

export function ItemArtwork({
  category,
  large = false,
  photoUri,
  protectedPhoto = false,
}: {
  category: ItemCategory;
  large?: boolean;
  photoUri?: string;
  protectedPhoto?: boolean;
}) {
  const artwork = categoryArtwork[category];
  const size = large ? 104 : 56;
  const [failedUri, setFailedUri] = useState<string | null>(null);

  if (photoUri && failedUri !== photoUri) {
    return (
      <ItemPhoto
        uri={photoUri}
        protectedMode={protectedPhoto}
        variant="thumb"
        onError={() => setFailedUri(photoUri)}
        style={[styles.photo, { width: size, height: size }, large && styles.large]}
      />
    );
  }

  return (
    <View
      style={[
        styles.box,
        { width: size, height: size, backgroundColor: artwork.paper },
        large && styles.large,
      ]}
    >
      <MaterialCommunityIcons
        name={artwork.icon}
        size={large ? 43 : 25}
        color={artwork.ink}
      />
      {large ? (
        <View style={styles.spark}>
          <MaterialCommunityIcons name="check" size={13} color={colors.navyDeep} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
  },
  photo: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
  },
  large: { borderRadius: 28 },
  spark: {
    position: 'absolute',
    right: 5,
    bottom: 5,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.gold,
  },
});
