import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatItemDate } from '@/components/item-card';
import { ItemArtwork } from '@/components/item-artwork';
import { ItemPhoto } from '@/components/item-photo';
import { useItems } from '@/contexts/items-context';
import { shouldProtectItemPhoto } from '@/domain/items';
import { colors, spacing } from '@/theme/colors';

export default function ItemDetailScreen() {
  const { id, view } = useLocalSearchParams<{ id: string; view?: string }>();
  const router = useRouter();
  const { items, resolveItem } = useItems();
  const [shareError, setShareError] = useState('');
  const [actionError, setActionError] = useState('');
  const [resolving, setResolving] = useState(false);
  const [failedPhotoUri, setFailedPhotoUri] = useState<string | null>(null);
  const [authorPhotoPreview, setAuthorPhotoPreview] = useState<'public' | 'mine' | null>(null);
  const item = items.find((candidate) => candidate.id === id);

  async function handleResolve() {
    if (!item || resolving) return;
    setResolving(true);
    setActionError('');
    try {
      await resolveItem(item.id);
      router.back();
    } catch (error) {
      setActionError(
        error instanceof Error && error.message
          ? error.message
          : 'Não foi possível marcar como resolvido.',
      );
    } finally {
      setResolving(false);
    }
  }

  async function shareItem() {
    if (!item) return;
    try {
      const contactLine = item.contact ? `\nContato: ${item.contact}` : '';
      await Share.share({
        message: `${item.title} — ${item.kind === 'lost' ? 'perdido' : 'encontrado'} no ${item.location}.${contactLine}\n\nAviso do Achados no Campus.`,
      });
      setShareError('');
    } catch {
      setShareError('Não foi possível abrir o menu de compartilhamento.');
    }
  }

  if (!item) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.notFound}>
          <Text style={styles.title}>Aviso não encontrado</Text>
          <Pressable onPress={() => router.replace('/')} style={styles.backLink}>
            <Text style={styles.backLinkText}>Voltar ao mural</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const found = item.kind === 'found';
  const typeLabel = item.status === 'resolved' ? 'RESOLVIDO' : found ? 'ITEM ENCONTRADO' : 'ITEM PERDIDO';
  const typeInk = item.status === 'resolved' ? colors.muted : found ? '#168B7D' : colors.navy;
  const typeFill = item.status === 'resolved' ? colors.canvas : found ? colors.tealSoft : colors.blueSoft;

  const hasPhoto = Boolean(item.photoUri && failedPhotoUri !== item.photoUri);
  const showMinePhoto = item.isMine
    ? authorPhotoPreview === null
      ? view === 'mine'
      : authorPhotoPreview === 'mine'
    : false;
  const protectPhoto = shouldProtectItemPhoto(item, showMinePhoto);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={() => router.back()} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={21} color={colors.navy} />
        </Pressable>
        <Text style={styles.topTitle}>DETALHES DO AVISO</Text>
        <View style={styles.topSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {hasPhoto && item.photoUri ? (
          <View style={styles.photoSection}>
            <View style={styles.photoCard}>
              <ItemPhoto
                uri={item.photoUri}
                protectedMode={protectPhoto}
                variant="detail"
                onError={() => setFailedPhotoUri(item.photoUri ?? null)}
                accessibilityLabel={`Foto de ${item.title}`}
                style={styles.photoImage}
              />
            </View>

            {item.isMine && found ? (
              <View style={styles.previewToggle}>
                {([
                  { value: 'public', label: 'Visão pública (protegida)', icon: 'shield-lock-outline' },
                  { value: 'mine', label: 'Minha foto original', icon: 'eye-outline' },
                ] as const).map((option) => {
                  const selected = (option.value === 'mine') === showMinePhoto;
                  return (
                    <Pressable
                      key={option.value}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => setAuthorPhotoPreview(option.value)}
                      style={[styles.previewOption, selected && styles.previewOptionSelected]}
                    >
                      <MaterialCommunityIcons
                        name={option.icon}
                        size={14}
                        color={selected ? colors.white : colors.navy}
                      />
                      <Text style={[styles.previewOptionText, selected && styles.previewOptionTextSelected]}>
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : null}
          </View>
        ) : (
          <View style={styles.artworkWrap}>
            <View style={styles.artworkGlow} />
            <ItemArtwork category={item.category} large />
          </View>
        )}

        <View style={[styles.typeBadge, { backgroundColor: typeFill }]}>
          <View style={[styles.typeDot, { backgroundColor: typeInk }]} />
          <Text style={[styles.typeText, { color: typeInk }]}>{typeLabel}</Text>
        </View>

        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.category}>{item.category}</Text>

        <View style={styles.infoBlock}>
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}><MaterialCommunityIcons name="map-marker-outline" size={18} color={colors.navy} /></View>
            <View style={styles.infoCopy}>
              <Text style={styles.infoLabel}>LOCAL</Text>
              <Text style={styles.infoValue}>{item.location}</Text>
            </View>
          </View>
          {found && item.custodyLocation ? (
            <>
              <View style={styles.rule} />
              <View style={styles.infoRow}>
                <View style={styles.infoIcon}><MaterialCommunityIcons name="archive-outline" size={18} color={colors.navy} /></View>
                <View style={styles.infoCopy}>
                  <Text style={styles.infoLabel}>GUARDADO EM</Text>
                  <Text style={styles.infoValue}>{item.custodyLocation}</Text>
                </View>
              </View>
            </>
          ) : null}
          <View style={styles.rule} />
          <View style={styles.infoRow}>
            <View style={[styles.infoIcon, styles.timeIcon]}><MaterialCommunityIcons name="clock-outline" size={18} color="#168B7D" /></View>
            <View style={styles.infoCopy}>
              <Text style={styles.infoLabel}>PUBLICADO</Text>
              <Text style={styles.infoValue}>{formatItemDate(item.createdAt)}</Text>
            </View>
          </View>
        </View>

        {item.description ? (
          <View style={styles.descriptionBlock}>
            <Text style={styles.infoLabel}>DETALHES</Text>
            <Text style={styles.description}>{item.description}</Text>
          </View>
        ) : null}

        {found && item.isMine ? (
          <View style={styles.ownerGuardBlock}>
            <View style={styles.ownerGuardHeader}>
              <MaterialCommunityIcons name="shield-key-outline" size={17} color={colors.navy} />
              <Text style={styles.ownerGuardTitle}>CONFERÊNCIA DO DONO · SÓ VOCÊ VÊ</Text>
            </View>
            <Text style={styles.ownerGuardText}>
              {item.verificationHint || 'Peça detalhes exclusivos que não foram publicados antes de entregar.'}
            </Text>
            <Text style={styles.ownerGuardHint}>
              Esse gabarito fica oculto no mural e na busca. Peça essa confirmação e confira documento ou desbloqueio na entrega.
            </Text>
          </View>
        ) : null}

        <View style={styles.contactBlock}>
          <Text style={styles.infoLabel}>COMBINE A DEVOLUÇÃO</Text>
          <View style={styles.contactRow}>
            <MaterialCommunityIcons name="account-circle-outline" size={21} color={colors.navy} />
            <Text style={styles.contactText}>{item.contact || 'Contato não informado'}</Text>
          </View>
          <Text style={styles.contactHint}>
            {found
              ? 'Para retirar este item, descreva um detalhe único que não foi publicado (ou confirme com documento/desbloqueio na entrega).'
              : 'Confirme os detalhes do item com a outra pessoa antes de combinar a entrega.'}
          </Text>
        </View>

        {actionError || shareError ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {actionError || shareError}
          </Text>
        ) : null}
      </ScrollView>

      <View style={styles.actions}>
        {item.isMine && item.status === 'open' ? (
          <Pressable
            accessibilityRole="button"
            disabled={resolving}
            onPress={() => {
              void handleResolve();
            }}
            style={[styles.primaryButton, resolving && styles.buttonDisabled]}
          >
            <MaterialCommunityIcons name="check-circle-outline" size={19} color={colors.navyDeep} />
            <Text style={styles.primaryText}>
              {resolving ? 'Salvando...' : 'Marcar como resolvido'}
            </Text>
          </Pressable>
        ) : item.status === 'resolved' ? (
          <View style={styles.resolvedNote}>
            <MaterialCommunityIcons name="check-circle" size={19} color="#168B7D" />
            <Text style={styles.resolvedText}>Este aviso já foi resolvido.</Text>
          </View>
        ) : (
          <Pressable accessibilityRole="button" onPress={shareItem} style={styles.primaryButton}>
            <MaterialCommunityIcons name="share-variant-outline" size={18} color={colors.navyDeep} />
            <Text style={styles.primaryText}>Compartilhar aviso</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.page, paddingTop: 3, paddingBottom: 8 },
  backButton: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: colors.blueSoft },
  topTitle: { flex: 1, textAlign: 'center', color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1.6 },
  topSpacer: { width: 38 },
  content: { paddingHorizontal: spacing.page, paddingBottom: 18 },
  artworkWrap: { alignSelf: 'center', marginTop: 6, marginBottom: 17 },
  artworkGlow: { position: 'absolute', width: 116, height: 116, borderRadius: 38, backgroundColor: colors.tealSoft, transform: [{ rotate: '12deg' }], top: 3, left: -6 },
  photoSection: { marginTop: 6, marginBottom: 17, gap: 9 },
  photoCard: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.paper,
  },
  photoImage: { width: '100%', height: 220 },
  previewToggle: {
    flexDirection: 'row',
    gap: 6,
    padding: 4,
    borderRadius: 12,
    backgroundColor: '#E9ECE7',
  },
  previewOption: {
    flex: 1,
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: 9,
    paddingHorizontal: 8,
  },
  previewOptionSelected: { backgroundColor: colors.navy },
  previewOptionText: { color: colors.navy, fontSize: 11, fontWeight: '700' },
  previewOptionTextSelected: { color: colors.white },
  typeBadge: { flexDirection: 'row', alignSelf: 'center', alignItems: 'center', gap: 6, borderRadius: 6, paddingHorizontal: 9, paddingVertical: 6 },
  typeDot: { width: 6, height: 6, borderRadius: 3 },
  typeText: { fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  title: { color: colors.navyDeep, fontSize: 25, fontWeight: '800', textAlign: 'center', letterSpacing: -0.6, marginTop: 10 },
  category: { color: colors.muted, fontSize: 12, textAlign: 'center', marginTop: 4 },
  infoBlock: { marginTop: 22, paddingHorizontal: 13, paddingVertical: 4, borderRadius: 16, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 11 },
  infoIcon: { width: 35, height: 35, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.blueSoft },
  timeIcon: { backgroundColor: colors.tealSoft },
  infoCopy: { flex: 1 },
  infoLabel: { color: colors.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1 },
  infoValue: { color: colors.text, fontSize: 13, fontWeight: '700', marginTop: 3 },
  rule: { height: 1, backgroundColor: colors.line, marginLeft: 46 },
  descriptionBlock: { marginTop: 19 },
  description: { color: colors.body, fontSize: 13, lineHeight: 20, marginTop: 7 },
  ownerGuardBlock: {
    marginTop: 18,
    padding: 13,
    borderRadius: 14,
    backgroundColor: colors.blueSoft,
    borderWidth: 1,
    borderColor: '#D5E0F3',
  },
  ownerGuardHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ownerGuardTitle: { color: colors.navy, fontSize: 9, fontWeight: '800', letterSpacing: 0.9 },
  ownerGuardText: { color: colors.navyDeep, fontSize: 13, fontWeight: '700', lineHeight: 19, marginTop: 7 },
  ownerGuardHint: { color: colors.body, fontSize: 11, lineHeight: 16, marginTop: 5 },
  contactBlock: { marginTop: 20, paddingTop: 17, borderTopWidth: 1, borderColor: colors.line },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 9 },
  contactText: { color: colors.text, fontSize: 14, fontWeight: '700' },
  contactHint: { color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 6 },
  error: { color: colors.red, fontSize: 12, marginTop: 14 },
  actions: { paddingHorizontal: spacing.page, paddingTop: 10, paddingBottom: 8, borderTopWidth: 1, borderColor: colors.line, backgroundColor: colors.canvas },
  primaryButton: { minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 13, backgroundColor: colors.gold },
  buttonDisabled: { opacity: 0.6 },
  primaryText: { color: colors.navyDeep, fontSize: 13, fontWeight: '800' },
  resolvedNote: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 13, backgroundColor: colors.tealSoft },
  resolvedText: { color: '#157E72', fontSize: 13, fontWeight: '700' },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  backLink: { marginTop: 12 },
  backLinkText: { color: colors.navy, fontWeight: '700' },
});
