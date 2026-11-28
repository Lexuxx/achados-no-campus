import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandLockup } from '@/components/brand-lockup';
import { EmptyState } from '@/components/empty-state';
import { ItemCard } from '@/components/item-card';
import { useItems } from '@/contexts/items-context';
import { colors, spacing } from '@/theme/colors';

export default function MyItemsScreen() {
  const router = useRouter();
  const { items, refreshing, refreshItems } = useItems();

  useFocusEffect(
    useCallback(() => {
      void refreshItems({ silent: true });
    }, [refreshItems]),
  );

  const myItems = items.filter((item) => item.isMine);
  const activeCount = myItems.filter((item) => item.status === 'open').length;
  const resolvedCount = myItems.filter((item) => item.status === 'resolved').length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              void refreshItems();
            }}
            tintColor={colors.navy}
            colors={[colors.navy]}
          />
        }
      >
        <View style={styles.header}>
          <BrandLockup compact />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Criar novo aviso"
            onPress={() => router.push('/novo')}
            style={styles.addButton}
          >
            <MaterialCommunityIcons name="plus" size={22} color={colors.white} />
          </Pressable>
        </View>

        <Text style={styles.eyebrow}>SEU ESPAÇO</Text>
        <Text style={styles.title}>Meus avisos</Text>
        <Text style={styles.subtitle}>Acompanhe os itens que você publicou neste aparelho.</Text>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{activeCount}</Text>
            <Text style={styles.statLabel}>EM ABERTO</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{resolvedCount}</Text>
            <Text style={styles.statLabel}>RESOLVIDOS</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Publicados por você</Text>
          <Text style={styles.count}>{myItems.length}</Text>
        </View>

        <View style={styles.list}>
          {myItems.map((item) => <ItemCard key={item.id} item={item} revealMinePhoto />)}
          {myItems.length === 0 ? (
            <EmptyState
              title="Seus avisos aparecem aqui"
              description="Publique um item perdido ou encontrado e acompanhe quando ele for devolvido."
            />
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  content: { paddingHorizontal: spacing.page, paddingTop: 8, paddingBottom: 24 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  addButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: colors.navy },
  eyebrow: { color: '#168B7D', fontSize: 9, fontWeight: '800', letterSpacing: 1.3, marginTop: 28 },
  title: { color: colors.navyDeep, fontSize: 30, fontWeight: '800', letterSpacing: -0.8, marginTop: 6 },
  subtitle: { color: colors.body, fontSize: 13, lineHeight: 19, marginTop: 6 },
  statsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 22, paddingVertical: 15, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line },
  stat: { flex: 1 },
  statValue: { color: colors.navy, fontSize: 22, fontWeight: '800' },
  statLabel: { color: colors.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1, marginTop: 2 },
  statDivider: { width: 1, height: 34, backgroundColor: colors.line, marginHorizontal: 18 },
  section: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 23, marginBottom: 11 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  count: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  list: { gap: 9 },
});
