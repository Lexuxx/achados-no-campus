import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandLockup } from '@/components/brand-lockup';
import { EmptyState } from '@/components/empty-state';
import { ItemCard } from '@/components/item-card';
import { useItems } from '@/contexts/items-context';
import { filterCampusItems, type ItemListFilter } from '@/domain/items';
import { colors, spacing } from '@/theme/colors';

const filters: { value: ItemListFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'lost', label: 'Perdidos' },
  { value: 'found', label: 'Encontrados' },
];

export default function MuralScreen() {
  const router = useRouter();
  const { items, ready, refreshing, syncMode, syncError, refreshItems } = useItems();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ItemListFilter>('all');

  useFocusEffect(
    useCallback(() => {
      void refreshItems({ silent: true });
      const timer = setInterval(() => {
        void refreshItems({ silent: true });
      }, 10000);
      return () => clearInterval(timer);
    }, [refreshItems]),
  );

  const openCount = items.filter((item) => item.status === 'open').length;
  const visibleItems = useMemo(() => {
    return filterCampusItems(items, filter, query);
  }, [filter, items, query]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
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
        <View style={styles.topRow}>
          <BrandLockup />
          <View style={styles.campusTag}>
            <MaterialCommunityIcons name="map-marker" size={12} color={colors.navy} />
            <Text style={styles.campusText}>CAMPUS</Text>
          </View>
        </View>

        <View style={styles.intro}>
          <Text style={styles.eyebrow}>A COMUNIDADE AJUDA A ENCONTRAR</Text>
          <Text style={styles.heading}>
            Perdeu ou{ '\n' }
            encontrou algo?
          </Text>
          <Text style={styles.subheading}>
            Um aviso simples pode devolver um objeto importante.
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/novo')}
          android_ripple={{ color: '#25477F' }}
          style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
        >
          <View style={styles.ctaIcon}>
            <MaterialCommunityIcons name="plus" size={22} color={colors.navyDeep} />
          </View>
          <View style={styles.ctaCopy}>
            <Text style={styles.ctaTitle}>Publicar um aviso</Text>
            <Text style={styles.ctaSubtitle}>Perdi ou encontrei um item</Text>
          </View>
          <MaterialCommunityIcons name="arrow-top-right" size={19} color={colors.white} />
        </Pressable>

        <View style={styles.searchBox}>
          <MaterialCommunityIcons name="magnify" size={21} color={colors.muted} />
          <TextInput
            accessibilityLabel="Buscar avisos"
            value={query}
            onChangeText={setQuery}
            placeholder="Buscar objeto ou local"
            placeholderTextColor={colors.muted}
            returnKeyType="search"
            style={styles.searchInput}
          />
          {query.length > 0 ? (
            <Pressable accessibilityLabel="Limpar busca" onPress={() => setQuery('')} hitSlop={8}>
              <MaterialCommunityIcons name="close-circle" size={18} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.filterRow}>
          {filters.map((option) => {
            const selected = filter === option.value;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setFilter(option.value)}
                style={[styles.filter, selected && styles.filterSelected]}
              >
                <Text style={[styles.filterText, selected && styles.filterTextSelected]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionTitle}>Avisos recentes</Text>
            <Text style={styles.sectionSubtitle}>
              {openCount === 1 ? '1 aviso em aberto' : `${openCount} avisos em aberto`}
            </Text>
          </View>
          <View style={styles.onlineActions}>
            <View style={styles.onlineMark}>
              <View style={[styles.onlineDot, syncMode === 'local' && styles.offlineDot]} />
              <Text style={styles.onlineText}>
                {syncMode === 'online' ? 'MURAL ONLINE' : 'MURAL LOCAL'}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Atualizar mural"
              disabled={refreshing}
              onPress={() => {
                void refreshItems();
              }}
              hitSlop={8}
              style={({ pressed }) => [styles.refreshButton, (pressed || refreshing) && styles.refreshButtonPressed]}
            >
              <MaterialCommunityIcons name="refresh" size={16} color={colors.navy} />
            </Pressable>
          </View>
        </View>

        {syncError ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              void refreshItems();
            }}
            style={styles.syncNotice}
          >
            <MaterialCommunityIcons name="cloud-off-outline" size={15} color={colors.navy} />
            <Text style={styles.syncNoticeText}>{syncError} Toque para tentar novamente.</Text>
          </Pressable>
        ) : null}

        <View style={styles.list}>
          {visibleItems.map((item) => <ItemCard key={item.id} item={item} />)}
          {visibleItems.length === 0 ? (
            <EmptyState
              title={ready ? 'Nenhum aviso por aqui' : 'Carregando avisos'}
              description="Tente outra busca ou publique o primeiro aviso para a comunidade."
            />
          ) : null}
        </View>

        <View style={styles.footerNote}>
          <MaterialCommunityIcons name="heart-outline" size={15} color={colors.teal} />
          <Text style={styles.footerText}>Encontrou? Ajude a devolver.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  content: { paddingHorizontal: spacing.page, paddingTop: 8, paddingBottom: 24 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  campusTag: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: colors.blueSoft, borderRadius: 7, paddingHorizontal: 8, paddingVertical: 6,
  },
  campusText: { color: colors.navy, fontSize: 9, fontWeight: '800', letterSpacing: 1.1 },
  intro: { marginTop: 24, marginBottom: 17 },
  eyebrow: { color: '#168B7D', fontSize: 9, fontWeight: '800', letterSpacing: 1.25 },
  heading: { color: colors.navyDeep, fontSize: 30, fontWeight: '800', lineHeight: 35, letterSpacing: -0.9, marginTop: 8 },
  subheading: { color: colors.body, fontSize: 13, lineHeight: 19, marginTop: 8, maxWidth: 280 },
  cta: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    minHeight: 68, borderRadius: 17, paddingHorizontal: 13, paddingVertical: 10,
    backgroundColor: colors.navy,
  },
  ctaPressed: { opacity: 0.87 },
  ctaIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' },
  ctaCopy: { flex: 1 },
  ctaTitle: { color: colors.white, fontSize: 14, fontWeight: '800' },
  ctaSubtitle: { color: '#DCE5F4', fontSize: 11, marginTop: 3 },
  searchBox: {
    height: 49, flexDirection: 'row', alignItems: 'center', gap: 9,
    marginTop: 22, paddingHorizontal: 13, borderRadius: 14,
    backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line,
  },
  searchInput: { flex: 1, color: colors.text, fontSize: 13, paddingVertical: 0 },
  filterRow: { flexDirection: 'row', gap: 8, marginTop: 13 },
  filter: { borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#ECEEE9' },
  filterSelected: { backgroundColor: colors.tealSoft },
  filterText: { color: colors.body, fontSize: 11, fontWeight: '700' },
  filterTextSelected: { color: '#157E72' },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 24, marginBottom: 11 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },
  sectionSubtitle: { color: colors.muted, fontSize: 11, marginTop: 3 },
  onlineActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  onlineMark: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  onlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.teal },
  offlineDot: { backgroundColor: colors.gold },
  onlineText: { color: colors.muted, fontSize: 8, fontWeight: '800', letterSpacing: 0.8 },
  refreshButton: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.blueSoft,
  },
  refreshButtonPressed: { opacity: 0.6 },
  syncNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 11,
    backgroundColor: colors.blueSoft,
    marginBottom: 10,
  },
  syncNoticeText: { flex: 1, color: colors.navy, fontSize: 11, fontWeight: '600' },
  list: { gap: 9 },
  footerNote: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 20 },
  footerText: { color: colors.muted, fontSize: 11, fontWeight: '600' },
});
