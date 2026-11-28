import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { shouldProtectItemPhoto } from '@/domain/items';
import { colors } from '@/theme/colors';
import type { CampusItem } from '@/types/item';
import { ItemArtwork } from './item-artwork';

export function formatItemDate(value: string) {
  const date = new Date(value);
  const today = new Date();
  const time = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  if (date.toDateString() === today.toDateString()) return `Hoje · ${time}`;

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return `Ontem · ${time}`;

  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

export function ItemCard({
  item,
  revealMinePhoto = false,
}: {
  item: CampusItem;
  revealMinePhoto?: boolean;
}) {
  const router = useRouter();
  const kindLabel = item.kind === 'lost' ? 'PERDIDO' : 'ENCONTRADO';
  const stateLabel = item.status === 'resolved' ? 'RESOLVIDO' : kindLabel;
  const labelColor = item.status === 'resolved' ? colors.muted : item.kind === 'lost' ? colors.navy : '#168B7D';
  const labelBackground = item.status === 'resolved' ? colors.canvas : item.kind === 'lost' ? colors.blueSoft : colors.tealSoft;
  const protectPhoto = shouldProtectItemPhoto(item, revealMinePhoto);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.title}, ${stateLabel.toLowerCase()}, ${item.location}${protectPhoto && item.photoUri ? ', foto protegida' : ''}`}
      onPress={() =>
        router.push({
          pathname: '/item/[id]',
          params: revealMinePhoto ? { id: item.id, view: 'mine' } : { id: item.id },
        })
      }
      android_ripple={{ color: '#EEF1EF' }}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <ItemArtwork
        category={item.category}
        photoUri={item.photoUri}
        protectedPhoto={protectPhoto}
      />
      <View style={styles.copy}>
        <View style={styles.metaRow}>
          <View style={[styles.status, { backgroundColor: labelBackground }]}>
            <Text style={[styles.statusText, { color: labelColor }]}>{stateLabel}</Text>
          </View>
          <Text style={styles.date}>{formatItemDate(item.createdAt)}</Text>
        </View>
        <Text numberOfLines={1} style={styles.title}>{item.title}</Text>
        <Text numberOfLines={1} style={styles.location}>
          <MaterialCommunityIcons name="map-marker-outline" size={13} color={colors.muted} />
          {' '}{item.location}
        </Text>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={22} color="#A8B0B7" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 88,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 18,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
  },
  pressed: { opacity: 0.84 },
  copy: { flex: 1, minWidth: 0 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  status: { borderRadius: 5, paddingHorizontal: 7, paddingVertical: 3 },
  statusText: { fontSize: 8, fontWeight: '800', letterSpacing: 0.75 },
  date: { color: colors.muted, fontSize: 10, fontWeight: '600' },
  title: { color: colors.text, fontSize: 15, fontWeight: '700', marginTop: 6 },
  location: { color: colors.body, fontSize: 11, marginTop: 4 },
});
