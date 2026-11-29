import * as ImagePicker from 'expo-image-picker';
import { Stack } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
} from 'react-native';

import { CardFace } from '@/components/CardFace';
import { DraggableList } from '@/components/DraggableList';
import { HeaderButton } from '@/components/HeaderButton';
import { FIELD_ICONS, Icon } from '@/components/Icon';
import { Button } from '@/components/ui';
import { useAuth } from '@/data/AuthContext';
import { showError } from '@/lib/confirm';
import { imageUrl, uploadImage } from '@/lib/images';
import { goBack } from '@/lib/nav';
import { S } from '@/lib/strings';
import { FIELD_TYPES, THEMES, type CardField, type CardInput, type CardTheme, type FieldType } from '@/types/card';
import { C, R, S as SP, T } from '@/theme';

const ROW_HEIGHT = 84;

/** Each row gets a local key so React can track rows while dragging/deleting. */
type EditableField = CardField & { key: string };

/** An image slot: unchanged stored path, a newly picked local file, or removed. */
type ImageState = { kind: 'stored'; path: string | null } | { kind: 'picked'; uri: string; mimeType: string };

let keySeq = 0;
const nextKey = () => `f${++keySeq}`;

const KEYBOARD: Partial<Record<FieldType, KeyboardTypeOptions>> = {
  phone: 'phone-pad',
  email: 'email-address',
  link: 'url',
  linkedin: 'url',
};

const NO_AUTOCAP: FieldType[] = ['email', 'link', 'linkedin', 'instagram', 'x', 'wechat'];

export function CardEditor({
  title: screenTitle,
  initial,
  cardId,
  onSave,
  onDelete,
}: {
  title: string;
  initial: CardInput;
  cardId?: string;
  onSave: (input: CardInput) => Promise<void>;
  onDelete?: () => Promise<void>;
}) {
  const { session } = useAuth();
  const [title, setTitle] = useState(initial.title);
  const [isPublic, setIsPublic] = useState(initial.is_public);
  const [theme, setTheme] = useState<CardTheme>(initial.theme);
  const [photo, setPhoto] = useState<ImageState>({ kind: 'stored', path: initial.photo_path });
  const [logo, setLogo] = useState<ImageState>({ kind: 'stored', path: initial.logo_path });
  const [fields, setFields] = useState<EditableField[]>(() =>
    [...initial.fields].sort((a, b) => a.order - b.order).map((f) => ({ ...f, key: nextKey() })),
  );
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const [busy, setBusy] = useState(false);

  const patchField = (key: string, patch: Partial<CardField>) =>
    setFields((prev) => prev.map((f) => (f.key === key ? { ...f, ...patch } : f)));

  const removeField = (key: string) => setFields((prev) => prev.filter((f) => f.key !== key));

  const addField = (type: FieldType) =>
    setFields((prev) => [...prev, { key: nextKey(), type, label: S.fieldTypes[type], value: '', order: prev.length }]);

  const reorder = useCallback((from: number, to: number) => {
    setFields((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }, []);

  const pick = async (set: (s: ImageState) => void, square: boolean) => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      showError(new Error(S.editor.photoPermission));
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: square ? [1, 1] : undefined,
      quality: 0.8,
    });
    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    set({ kind: 'picked', uri: asset.uri, mimeType: asset.mimeType ?? 'image/jpeg' });
  };

  const resolveImage = async (state: ImageState): Promise<string | null> => {
    if (state.kind === 'stored') return state.path;
    return uploadImage(session!.user.id, state.uri, state.mimeType);
  };

  const save = async () => {
    if (!title.trim()) {
      showError(new Error(S.editor.nameRequired));
      return;
    }
    setBusy(true);
    try {
      const [photo_path, logo_path] = await Promise.all([resolveImage(photo), resolveImage(logo)]);
      await onSave({
        title: title.trim(),
        is_public: isPublic,
        theme,
        photo_path,
        logo_path,
        fields: fields
          .filter((f) => f.value.trim())
          .map(({ key: _key, ...f }, i) => ({ ...f, label: f.label.trim(), value: f.value.trim(), order: i })),
      });
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!onDelete) return;
    setBusy(true);
    try {
      await onDelete();
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };

  const previewUri = (s: ImageState) => (s.kind === 'picked' ? s.uri : imageUrl(s.path));

  return (
    <ScrollView contentContainerStyle={styles.container} scrollEnabled={scrollEnabled} keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={{
          title: screenTitle,
          headerLeft: () => <HeaderButton label={S.common.cancel} onPress={() => goBack()} disabled={busy} />,
          headerRight: () => <HeaderButton label={S.common.save} bold busy={busy} onPress={save} />,
        }}
      />

      {/* Live preview */}
      <CardFace
        card={{
          title: title || S.editor.cardNamePlaceholder.replace('e.g. ', ''),
          fields,
          theme,
          photo_path: null,
          logo_path: null,
          is_public: isPublic,
        }}
        photoUri={previewUri(photo)}
        logoUri={previewUri(logo)}
      />

      <View style={styles.box}>
        <Text style={styles.label}>{S.editor.cardName}</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          style={styles.input}
          placeholder={S.editor.cardNamePlaceholder}
          placeholderTextColor={C.tertiary}
          autoCapitalize="words"
        />
        <Text style={styles.hint}>{S.editor.cardNameHint}</Text>

        <View style={styles.images}>
          <ImageSlot
            label={S.editor.photo}
            uri={previewUri(photo)}
            round
            onPick={() => pick(setPhoto, true)}
            onRemove={() => setPhoto({ kind: 'stored', path: null })}
          />
          <ImageSlot
            label={S.editor.logo}
            uri={previewUri(logo)}
            onPick={() => pick(setLogo, false)}
            onRemove={() => setLogo({ kind: 'stored', path: null })}
          />
        </View>

        <Text style={styles.label}>{S.editor.color}</Text>
        <View style={styles.swatches}>
          {THEMES.map((t) => {
            const selected = t.background === theme.background;
            return (
              <Pressable
                key={t.background}
                onPress={() => setTheme(t)}
                accessibilityLabel={t.background}
                accessibilityState={{ selected }}
                style={[styles.swatch, { backgroundColor: t.background }, selected && styles.swatchSelected]}
              >
                <View style={[styles.swatchDot, { backgroundColor: t.accent }]} />
              </Pressable>
            );
          })}
        </View>

        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text style={T.body}>{S.editor.public}</Text>
            <Text style={styles.hint}>{S.editor.publicHint}</Text>
          </View>
          <Switch value={isPublic} onValueChange={setIsPublic} trackColor={{ true: C.tint, false: C.border }} />
        </View>
        {cardId ? <Text style={styles.hint}>{S.editor.idNote(cardId)}</Text> : null}
      </View>

      <Text style={styles.sectionTitle}>
        {S.editor.fields.toUpperCase()} · {S.editor.dragHint}
      </Text>
      <DraggableList
        items={fields}
        keyExtractor={(f) => f.key}
        rowHeight={ROW_HEIGHT}
        onReorder={reorder}
        onDragActiveChange={(active) => setScrollEnabled(!active)}
        renderItem={(f, _index, handle) => (
          <View style={styles.fieldRow}>
            {handle}
            <View style={styles.fieldIcon}>
              <Icon name={FIELD_ICONS[f.type]} size={16} color={C.tint} />
            </View>
            <View style={styles.fieldInputs}>
              <TextInput
                value={f.label}
                onChangeText={(label) => patchField(f.key, { label })}
                style={styles.labelInput}
                placeholder={S.fieldTypes[f.type]}
                placeholderTextColor={C.tertiary}
              />
              <TextInput
                value={f.value}
                onChangeText={(value) => patchField(f.key, { value })}
                style={styles.valueInput}
                placeholder={S.fieldPlaceholders[f.type]}
                placeholderTextColor={C.tertiary}
                autoCapitalize={NO_AUTOCAP.includes(f.type) ? 'none' : 'sentences'}
                autoCorrect={!NO_AUTOCAP.includes(f.type)}
                keyboardType={KEYBOARD[f.type] ?? 'default'}
              />
            </View>
            <Pressable onPress={() => removeField(f.key)} hitSlop={10} accessibilityLabel={`Remove ${f.label}`}>
              <Icon name="remove-circle" size={22} color={C.danger} />
            </Pressable>
          </View>
        )}
      />

      <Text style={styles.sectionTitle}>{S.editor.addField.toUpperCase()}</Text>
      <View style={styles.chips}>
        {FIELD_TYPES.map((t) => (
          <Pressable key={t} onPress={() => addField(t)} style={({ pressed }) => [styles.chip, pressed && { opacity: 0.7 }]}>
            <Icon name={FIELD_ICONS[t]} size={14} color={C.tint} />
            <Text style={styles.chipText}>{S.fieldTypes[t]}</Text>
          </Pressable>
        ))}
      </View>

      {onDelete ? (
        <Button label={S.editor.deleteCard} icon="trash-outline" variant="destructive" onPress={remove} disabled={busy} />
      ) : null}
    </ScrollView>
  );
}

function ImageSlot({
  label,
  uri,
  round,
  onPick,
  onRemove,
}: {
  label: string;
  uri: string | null;
  round?: boolean;
  onPick: () => void;
  onRemove: () => void;
}) {
  return (
    <View style={styles.slot}>
      <Pressable
        onPress={onPick}
        accessibilityRole="button"
        accessibilityLabel={`${uri ? S.editor.changeImage : S.editor.addImage} ${label}`}
        style={[styles.slotImage, round && { borderRadius: 999 }]}
      >
        {uri ? (
          <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode={round ? 'cover' : 'contain'} />
        ) : (
          <Icon name={round ? 'person-circle-outline' : 'image-outline'} size={28} color={C.tertiary} />
        )}
      </Pressable>
      <Text style={styles.slotLabel}>{label}</Text>
      <View style={styles.slotActions}>
        <Pressable onPress={onPick} hitSlop={6}>
          <Text style={styles.slotLink}>{uri ? S.editor.changeImage : S.editor.addImage}</Text>
        </Pressable>
        {uri ? (
          <Pressable onPress={onRemove} hitSlop={6}>
            <Text style={[styles.slotLink, { color: C.danger }]}>{S.editor.removeImage}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: SP.lg, gap: SP.md, paddingBottom: 48 },
  box: { backgroundColor: C.surface, borderRadius: R.lg, padding: SP.lg, gap: SP.sm },
  label: { ...T.caption, marginTop: SP.xs },
  input: {
    fontSize: 17,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.border,
    color: C.text,
  },
  hint: T.caption,
  images: { flexDirection: 'row', gap: SP.xl, marginVertical: SP.sm },
  slot: { alignItems: 'center', gap: 4 },
  slotImage: {
    width: 72,
    height: 72,
    borderRadius: R.md,
    backgroundColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  slotLabel: { ...T.footnote, fontWeight: '600' },
  slotActions: { flexDirection: 'row', gap: SP.md },
  slotLink: { color: C.tint, fontSize: 13, fontWeight: '500' },
  swatches: { flexDirection: 'row', gap: SP.md, paddingVertical: SP.xs },
  swatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
  },
  swatchDot: { width: 10, height: 10, borderRadius: 5 },
  swatchSelected: { borderWidth: 3, borderColor: C.tint },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: SP.md, marginTop: SP.sm },
  sectionTitle: { ...T.sectionHeader, marginLeft: SP.xs, marginTop: SP.sm },
  fieldRow: {
    flex: 1,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: R.md,
    paddingRight: SP.md,
    gap: SP.sm,
  },
  fieldIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: C.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldInputs: { flex: 1, gap: 2 },
  labelInput: { fontSize: 12, color: C.secondary, paddingVertical: 2 },
  valueInput: { fontSize: 16, paddingVertical: 4, color: C.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SP.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.surface,
    borderRadius: R.pill,
    paddingHorizontal: SP.md,
    paddingVertical: 8,
  },
  chipText: { color: C.tint, fontWeight: '500' },
});
