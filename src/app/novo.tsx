import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import {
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
import { colors, spacing } from '@/theme/colors';
import { itemCategories, type ItemCategory, type ItemKind } from '@/types/item';

export default function NewItemScreen() {
  const router = useRouter();
  const { addItem } = useItems();
  const [kind, setKind] = useState<ItemKind>('lost');
  const [category, setCategory] = useState<ItemCategory>('Eletrônicos');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [contact, setContact] = useState('');
  const [error, setError] = useState('');

  function publish() {
    if (title.trim().length < 3) {
      setError('Escreva um nome curto para o objeto.');
      return;
    }
    if (location.trim().length < 3) {
      setError('Informe onde o item foi perdido ou encontrado.');
      return;
    }

    addItem({
      title: title.trim(),
      kind,
      category,
      location: location.trim(),
      description: description.trim(),
      contact: contact.trim(),
    });
    router.replace('/meus-avisos');
  }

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
                  onPress={() => setKind(option.value)}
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

          <FieldLabel>DETALHES <Text style={styles.optional}>· OPCIONAL</Text></FieldLabel>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Cor, marca ou outro detalhe que ajude a identificar"
            placeholderTextColor={colors.muted}
            maxLength={240}
            multiline
            textAlignVertical="top"
            style={[styles.input, styles.multiline]}
          />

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
            <Text style={styles.privacyText}>No protótipo, os avisos ficam salvos somente neste aparelho.</Text>
          </View>

          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}

          <Pressable
            accessibilityRole="button"
            onPress={publish}
            android_ripple={{ color: '#25477F' }}
            style={({ pressed }) => [styles.submit, pressed && styles.submitPressed]}
          >
            <Text style={styles.submitText}>Publicar aviso</Text>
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
  privacyNote: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 17, paddingVertical: 10 },
  privacyText: { flex: 1, color: colors.muted, fontSize: 10, lineHeight: 15 },
  error: { color: colors.red, fontSize: 12, fontWeight: '700', marginTop: 4 },
  submit: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 11, borderRadius: 14, backgroundColor: colors.navy },
  submitPressed: { opacity: 0.87 },
  submitText: { color: colors.white, fontSize: 14, fontWeight: '800' },
});
