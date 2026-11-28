import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useItems } from '@/contexts/items-context';
import { validateNewCampusItem } from '@/domain/items';
import { colors, spacing } from '@/theme/colors';
import {
  itemCategories,
  itemCustodyOptions,
  type ItemCategory,
  type ItemCustody,
  type ItemKind,
} from '@/types/item';

export default function NewItemScreen() {
  const router = useRouter();
  const { addItem, syncMode } = useItems();
  const [kind, setKind] = useState<ItemKind>('lost');
  const [category, setCategory] = useState<ItemCategory>('Eletrônicos');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [contact, setContact] = useState('');
  const [photoUri, setPhotoUri] = useState<string | undefined>(undefined);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [verificationHint, setVerificationHint] = useState('');
  const [custodyLocation, setCustodyLocation] = useState<ItemCustody>('Comigo');
  const [photoNotice, setPhotoNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    let active = true;
    void ImagePicker.getPendingResultAsync()
      .then((pending) => {
        if (!active || !pending || 'code' in pending || pending.canceled) return;
        const asset = pending.assets[0];
        if (asset?.uri) {
          setPhotoUri(asset.uri);
          setPhotoBase64(asset.base64 ?? null);
          setError('');
        }
      })
      .catch(() => {
        // Ignora caso não haja resultado pendente da câmera/galeria no Android.
      });

    return () => {
      active = false;
    };
  }, []);

  async function pickPhoto(source: 'camera' | 'library') {
    if (busy) return;
    setBusy(true);
    setPhotoNotice('');

    try {
      const permission =
        source === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        setPhotoNotice(
          source === 'camera'
            ? 'Permita o acesso à câmera para fotografar o objeto.'
            : 'Permita o acesso às fotos para escolher uma imagem da galeria.',
        );
        return;
      }

      const pickerOptions: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
        base64: true,
      };

      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(pickerOptions)
          : await ImagePicker.launchImageLibraryAsync(pickerOptions);

      const asset = !result.canceled ? result.assets[0] : undefined;
      if (asset?.uri) {
        setPhotoUri(asset.uri);
        setPhotoBase64(asset.base64 ?? null);
        setError('');
      }
    } catch {
      setPhotoNotice(
        source === 'camera'
          ? 'Não foi possível abrir a câmera neste aparelho. Tente escolher uma foto da galeria.'
          : 'Não foi possível abrir a galeria de fotos.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function publish() {
    if (busy) return;
    const validation = validateNewCampusItem({
      kind,
      title,
      location,
      photoUri,
      verificationHint,
    });

    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    setBusy(true);
    setError('');
    try {
      const isFound = kind === 'found';

      await addItem(
        {
          title: title.trim(),
          kind,
          category,
          location: location.trim(),
          description: description.trim(),
          contact: contact.trim(),
          photoUri,
          verificationHint: isFound ? verificationHint.trim() : undefined,
          custodyLocation: isFound ? custodyLocation : undefined,
        },
        photoBase64,
      );
      router.replace('/meus-avisos');
    } catch (publishError) {
      setError(
        publishError instanceof Error && publishError.message
          ? publishError.message
          : 'Não foi possível publicar o aviso. Tente novamente.',
      );
    } finally {
      setBusy(false);
    }
  }

  const isFound = kind === 'found';

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.topBar}>
          <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={() => router.back()} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={21} color={colors.navy} />
          </Pressable>
          <Text style={styles.topTitle}>NOVO AVISO</Text>
          <View style={styles.topSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.heading}>O que aconteceu?</Text>
          <Text style={styles.lead}>Conte o essencial para ajudar a encontrar o dono.</Text>

          <Text style={styles.label}>TIPO DE AVISO</Text>
          <View style={styles.segment}>
            {([
              { value: 'lost', label: 'Perdi', icon: 'magnify' },
              { value: 'found', label: 'Encontrei', icon: 'check-circle-outline' },
            ] as const).map((option) => {
              const selected = kind === option.value;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    setKind(option.value);
                    setError('');
                  }}
                  style={[styles.segmentOption, selected && styles.segmentSelected]}
                >
                  <MaterialCommunityIcons name={option.icon} size={17} color={selected ? colors.white : colors.body} />
                  <Text style={[styles.segmentText, selected && styles.segmentTextSelected]}>{option.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <FieldLabel>OBJETO</FieldLabel>
          <TextInput
            value={title}
            onChangeText={(value) => { setTitle(value); setError(''); }}
            placeholder="Ex.: Fone sem fio preto"
            placeholderTextColor={colors.muted}
            maxLength={54}
            style={styles.input}
            returnKeyType="next"
          />

          <FieldLabel>CATEGORIA</FieldLabel>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
            {itemCategories.map((option) => {
              const selected = category === option;
              return (
                <Pressable
                  key={option}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => setCategory(option)}
                  style={[styles.categoryChip, selected && styles.categoryChipSelected]}
                >
                  <Text style={[styles.categoryText, selected && styles.categoryTextSelected]}>{option}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <FieldLabel>LOCAL NO CAMPUS</FieldLabel>
          <View style={styles.inputWithIcon}>
            <MaterialCommunityIcons name="map-marker-outline" size={18} color={colors.muted} />
            <TextInput
              value={location}
              onChangeText={(value) => { setLocation(value); setError(''); }}
              placeholder="Ex.: Biblioteca, perto da entrada"
              placeholderTextColor={colors.muted}
              maxLength={72}
              style={styles.inputInline}
              returnKeyType="next"
            />
          </View>

          <FieldLabel>DETALHES PÚBLICOS <Text style={styles.optional}>· OPCIONAL</Text></FieldLabel>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder={
              isFound
                ? 'Descrição geral sem revelar detalhes exclusivos do dono'
                : 'Cor, marca ou outro detalhe que ajude a identificar'
            }
            placeholderTextColor={colors.muted}
            maxLength={240}
            multiline
            textAlignVertical="top"
            style={[styles.input, styles.multiline]}
          />

          <FieldLabel>
            {isFound ? 'FOTO DE COMPROVAÇÃO ' : 'FOTO DO ITEM '}
            <Text style={isFound ? styles.required : styles.optional}>
              {isFound ? '· OBRIGATÓRIA' : '· OPCIONAL'}
            </Text>
          </FieldLabel>
          <Text style={styles.fieldHint}>
            {isFound
              ? 'Comprova que você está com o item. No mural ela fica borrada e sem cor para evitar fraudes.'
              : 'Ajuda outras pessoas a reconhecerem o objeto no mural.'}
          </Text>
          {photoUri ? (
            <View style={styles.photoCard}>
              <Image
                source={{ uri: photoUri }}
                resizeMode="cover"
                accessibilityLabel="Pré-visualização da foto do item"
                style={styles.photoPreview}
              />
              <View style={styles.photoActionsRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Tirar outra foto"
                  disabled={busy}
                  onPress={() => { void pickPhoto('camera'); }}
                  style={[styles.photoActionPill, busy && styles.buttonDisabled]}
                >
                  <MaterialCommunityIcons name="camera-outline" size={16} color={colors.navy} />
                  <Text style={styles.photoActionText}>Câmera</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Escolher outra foto da galeria"
                  disabled={busy}
                  onPress={() => { void pickPhoto('library'); }}
                  style={[styles.photoActionPill, busy && styles.buttonDisabled]}
                >
                  <MaterialCommunityIcons name="image-outline" size={16} color={colors.navy} />
                  <Text style={styles.photoActionText}>Galeria</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Remover foto"
                  disabled={busy}
                  onPress={() => {
                    setPhotoUri(undefined);
                    setPhotoBase64(null);
                    setPhotoNotice('');
                    setError('');
                  }}
                  style={[styles.photoActionPill, styles.photoRemovePill, busy && styles.buttonDisabled]}
                >
                  <MaterialCommunityIcons name="trash-can-outline" size={16} color={colors.red} />
                  <Text style={styles.photoRemoveText}>Remover</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.photoPickerRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tirar foto com a câmera"
                disabled={busy}
                onPress={() => { void pickPhoto('camera'); }}
                style={[styles.photoButton, busy && styles.buttonDisabled]}
              >
                <MaterialCommunityIcons name="camera-outline" size={19} color={colors.navy} />
                <Text style={styles.photoButtonText}>Tirar foto</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Escolher foto da galeria"
                disabled={busy}
                onPress={() => { void pickPhoto('library'); }}
                style={[styles.photoButton, busy && styles.buttonDisabled]}
              >
                <MaterialCommunityIcons name="image-outline" size={19} color={colors.navy} />
                <Text style={styles.photoButtonText}>Galeria</Text>
              </Pressable>
            </View>
          )}
          {photoNotice ? <Text accessibilityRole="alert" style={styles.photoNotice}>{photoNotice}</Text> : null}

          {isFound ? (
            <>
              <FieldLabel>
                DETALHE OCULTO PARA CONFERIR O DONO <Text style={styles.required}>· OBRIGATÓRIO</Text>
              </FieldLabel>
              <Text style={styles.fieldHint}>
                Não aparece no mural nem na busca. Só você vê para confirmar quem realmente perdeu.
              </Text>
              <View style={styles.inputWithIcon}>
                <MaterialCommunityIcons name="shield-key-outline" size={18} color={colors.navy} />
                <TextInput
                  value={verificationHint}
                  onChangeText={(value) => { setVerificationHint(value); setError(''); }}
                  placeholder="Ex.: Adesivo atrás, 3 chaves ou nome no RG"
                  placeholderTextColor={colors.muted}
                  maxLength={120}
                  style={styles.inputInline}
                />
              </View>

              <FieldLabel>ONDE O ITEM ESTÁ GUARDADO <Text style={styles.optional}>· OPCIONAL</Text></FieldLabel>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
                {itemCustodyOptions.map((option) => {
                  const selected = custodyLocation === option;
                  return (
                    <Pressable
                      key={option}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => setCustodyLocation(option)}
                      style={[styles.categoryChip, selected && styles.categoryChipSelected]}
                    >
                      <Text style={[styles.categoryText, selected && styles.categoryTextSelected]}>{option}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </>
          ) : null}

          <FieldLabel>CONTATO <Text style={styles.optional}>· OPCIONAL</Text></FieldLabel>
          <View style={styles.inputWithIcon}>
            <MaterialCommunityIcons name="at" size={18} color={colors.muted} />
            <TextInput
              value={contact}
              onChangeText={setContact}
              placeholder="Seu usuário para combinar a devolução"
              placeholderTextColor={colors.muted}
              maxLength={48}
              autoCapitalize="none"
              style={styles.inputInline}
              returnKeyType="done"
            />
          </View>

          <View style={styles.privacyNote}>
            <MaterialCommunityIcons name="shield-check-outline" size={17} color="#168B7D" />
            <Text style={styles.privacyText}>
              {syncMode === 'online'
                ? 'O aviso será salvo no servidor compartilhado; o gabarito oculto só fica visível neste aparelho.'
                : 'Sem conexão com o servidor no momento; o aviso será salvo localmente neste aparelho.'}
            </Text>
          </View>

          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}

          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={() => { void publish(); }}
            android_ripple={{ color: '#25477F' }}
            style={({ pressed }) => [styles.submit, (pressed || busy) && styles.submitPressed]}
          >
            <Text style={styles.submitText}>{busy ? 'Publicando...' : 'Publicar aviso'}</Text>
            <MaterialCommunityIcons name="arrow-right" size={19} color={colors.white} />
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function FieldLabel({ children }: { children: ReactNode }) {
  return <Text style={styles.label}>{children}</Text>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.page, paddingTop: 3, paddingBottom: 10 },
  backButton: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: colors.blueSoft },
  topTitle: { flex: 1, textAlign: 'center', color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1.7 },
  topSpacer: { width: 38 },
  content: { paddingHorizontal: spacing.page, paddingTop: 8, paddingBottom: 28 },
  heading: { color: colors.navyDeep, fontSize: 27, fontWeight: '800', letterSpacing: -0.7 },
  lead: { color: colors.body, fontSize: 13, lineHeight: 19, marginTop: 5, marginBottom: 20 },
  label: { color: colors.navy, fontSize: 9, fontWeight: '800', letterSpacing: 1.05, marginTop: 17, marginBottom: 8 },
  optional: { color: colors.muted, fontSize: 8, fontWeight: '700' },
  required: { color: '#168B7D', fontSize: 8, fontWeight: '800' },
  fieldHint: { color: colors.muted, fontSize: 11, lineHeight: 16, marginTop: -3, marginBottom: 9 },
  segment: { flexDirection: 'row', gap: 7, padding: 4, borderRadius: 13, backgroundColor: '#E9ECE7' },
  segmentOption: { flex: 1, minHeight: 43, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, borderRadius: 10 },
  segmentSelected: { backgroundColor: colors.navy },
  segmentText: { color: colors.body, fontSize: 12, fontWeight: '700' },
  segmentTextSelected: { color: colors.white },
  input: { minHeight: 48, borderWidth: 1, borderColor: colors.line, borderRadius: 12, backgroundColor: colors.paper, paddingHorizontal: 13, color: colors.text, fontSize: 13 },
  inputWithIcon: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 9, borderWidth: 1, borderColor: colors.line, borderRadius: 12, backgroundColor: colors.paper, paddingHorizontal: 13 },
  inputInline: { flex: 1, color: colors.text, fontSize: 13, paddingVertical: 0 },
  categories: { gap: 7, paddingRight: 8 },
  categoryChip: { paddingHorizontal: 11, paddingVertical: 9, borderRadius: 9, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line },
  categoryChipSelected: { backgroundColor: colors.tealSoft, borderColor: '#A9DDD3' },
  categoryText: { color: colors.body, fontSize: 10, fontWeight: '700' },
  categoryTextSelected: { color: '#157E72' },
  multiline: { minHeight: 82, paddingTop: 12 },
  photoPickerRow: { flexDirection: 'row', gap: 9 },
  photoButton: {
    flex: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    backgroundColor: colors.paper,
    paddingHorizontal: 12,
  },
  photoButtonText: { color: colors.navy, fontSize: 12, fontWeight: '700' },
  photoCard: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    backgroundColor: colors.paper,
    padding: 10,
    gap: 10,
  },
  photoPreview: { width: '100%', height: 180, borderRadius: 10, backgroundColor: colors.canvas },
  photoActionsRow: { flexDirection: 'row', gap: 8 },
  photoActionPill: {
    flex: 1,
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: 10,
    backgroundColor: colors.blueSoft,
    paddingHorizontal: 8,
  },
  photoActionText: { color: colors.navy, fontSize: 11, fontWeight: '700' },
  photoRemovePill: { backgroundColor: colors.redSoft },
  photoRemoveText: { color: colors.red, fontSize: 11, fontWeight: '700' },
  photoNotice: { color: colors.red, fontSize: 11, fontWeight: '600', marginTop: 7 },
  buttonDisabled: { opacity: 0.6 },
  privacyNote: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 17, paddingVertical: 10 },
  privacyText: { flex: 1, color: colors.muted, fontSize: 10, lineHeight: 15 },
  error: { color: colors.red, fontSize: 12, fontWeight: '700', marginTop: 4 },
  submit: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 11, borderRadius: 14, backgroundColor: colors.navy },
  submitPressed: { opacity: 0.87 },
  submitText: { color: colors.white, fontSize: 14, fontWeight: '800' },
});
