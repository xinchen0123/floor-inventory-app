import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import ConfirmModal from '@/components/ConfirmModal';
import { useApp } from '@/context/AppContext';
import {
  CATEGORIES,
  CATEGORY_FIELD,
  isLowStock,
  totalSqft,
  type StockCategory,
} from '@/lib/types';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, products, unlocked, applyStock, updateProduct, deleteProduct } = useApp();
  const product = products.find((p) => p.id === id);

  const [qty, setQty] = useState('');
  const [operator, setOperator] = useState('');
  const [pending, setPending] = useState<{ type: 'in' | 'out'; category: StockCategory } | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ name: '', note: '', unit: '', sqftPerUnit: '' });
  const [err, setErr] = useState('');
  const [askDelete, setAskDelete] = useState(false);

  const labels = useMemo(
    () => ({
      main: t.instock,
      edge: t.edge,
      stair: t.stair,
      tMolding: t.tMolding,
      reducer: t.reducer,
      endCap: t.endCap,
      stairNose: t.stairNose,
      quarterRound: t.quarterRound,
    }),
    [t]
  );

  if (!product) {
    return (
      <View style={styles.screen}>
        <Text style={styles.empty}>{t.loading}</Text>
      </View>
    );
  }

  const low = isLowStock(product);
  const sqft = totalSqft(product);

  const requireAdmin = () => {
    if (!unlocked) {
      router.push('/admin');
      return false;
    }
    return true;
  };

  const startEdit = () => {
    if (!requireAdmin()) return;
    setDraft({
      name: product.name || '',
      note: product.note || '',
      unit: product.unit || '',
      sqftPerUnit: String(product.sqftPerUnit || ''),
    });
    setEditing(true);
  };

  const saveEdit = async () => {
    await updateProduct(product.id, {
      name: draft.name,
      note: draft.note,
      unit: draft.unit,
      sqftPerUnit: parseFloat(draft.sqftPerUnit) || 0,
    });
    setEditing(false);
  };

  const onStock = (type: 'in' | 'out', category: StockCategory) => {
    if (!requireAdmin()) return;
    const n = parseInt(qty, 10);
    if (!n || n <= 0) {
      setErr(t.qtyRequired);
      return;
    }
    if (!operator.trim()) {
      setErr(t.operatorRequired);
      return;
    }
    setErr('');
    setPending({ type, category });
  };

  const confirmStock = async () => {
    if (!pending) return;
    const n = parseInt(qty, 10);
    await applyStock(product, pending.type, pending.category, n, operator.trim());
    setQty('');
    setPending(null);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      {editing ? (
        <View style={styles.card}>
          <Text style={styles.label}>{t.name}</Text>
          <TextInput style={styles.input} value={draft.name} onChangeText={(v) => setDraft({ ...draft, name: v })} />
          <Text style={styles.label}>{t.note}</Text>
          <TextInput style={styles.input} value={draft.note} onChangeText={(v) => setDraft({ ...draft, note: v })} />
          <Text style={styles.label}>{t.unit}</Text>
          <TextInput style={styles.input} value={draft.unit} onChangeText={(v) => setDraft({ ...draft, unit: v })} />
          <Text style={styles.label}>{t.sqft}</Text>
          <TextInput
            style={styles.input}
            value={draft.sqftPerUnit}
            onChangeText={(v) => setDraft({ ...draft, sqftPerUnit: v })}
            keyboardType="numeric"
          />
          <View style={styles.rowBtns}>
            <Pressable style={[styles.smallBtn, styles.gray]} onPress={() => setEditing(false)}>
              <Text style={styles.grayText}>{t.cancel}</Text>
            </Pressable>
            <Pressable style={[styles.smallBtn, styles.green]} onPress={saveEdit}>
              <Text style={styles.whiteText}>{t.save}</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={[styles.line, low.stock && styles.red]}>
            {t.instock}: {product.stock || 0} {product.unit || ''}
          </Text>
          <Text style={styles.line}>
            {t.totalArea}: {sqft.toFixed(2)} sqft
          </Text>
          <Text style={[styles.line, low.edge && styles.red]}>
            {t.edge}: {product.edgeStock || 0}
          </Text>
          <Text style={[styles.line, low.stair && styles.red]}>
            {t.stair}: {product.stairStock || 0}
          </Text>
          <Text style={styles.line}>{t.tMolding}: {product.tMolding || 0}</Text>
          <Text style={styles.line}>{t.reducer}: {product.reducer || 0}</Text>
          <Text style={styles.line}>{t.endCap}: {product.endCap || 0}</Text>
          <Text style={styles.line}>{t.stairNose}: {product.stairNose || 0}</Text>
          <Text style={styles.line}>{t.quarterRound}: {product.quarterRound || 0}</Text>
          {product.note ? <Text style={styles.note}>{product.note}</Text> : null}
          <View style={styles.rowBtns}>
            <Pressable style={[styles.smallBtn, styles.gray]} onPress={startEdit}>
              <Text style={styles.grayText}>{t.edit}</Text>
            </Pressable>
            <Pressable style={[styles.smallBtn, styles.redBtn]} onPress={() => {
              if (!requireAdmin()) return;
              setAskDelete(true);
            }}>
              <Text style={styles.whiteText}>{t.delete}</Text>
            </Pressable>
          </View>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.section}>{t.typeIn} / {t.typeOut}</Text>
        <Text style={styles.label}>{t.enterQty}</Text>
        <TextInput
          style={styles.input}
          value={qty}
          onChangeText={setQty}
          keyboardType="number-pad"
          placeholder="0"
        />
        <Text style={styles.label}>{t.operator}</Text>
        <TextInput style={styles.input} value={operator} onChangeText={setOperator} />
        {err ? <Text style={styles.err}>{err}</Text> : null}

        {CATEGORIES.map((cat) => {
          const field = CATEGORY_FIELD[cat];
          const val = product[field] || 0;
          return (
            <View key={cat} style={styles.catBlock}>
              <Text style={styles.catLabel}>
                {labels[cat]}  ({val})
              </Text>
              <View style={styles.rowBtns}>
                <Pressable style={[styles.action, styles.green]} onPress={() => onStock('in', cat)}>
                  <Text style={styles.whiteText}>+ {t.typeIn}</Text>
                </Pressable>
                <Pressable style={[styles.action, styles.redBtn]} onPress={() => onStock('out', cat)}>
                  <Text style={styles.whiteText}>- {t.typeOut}</Text>
                </Pressable>
              </View>
            </View>
          );
        })}
      </View>

      <ConfirmModal
        visible={!!pending}
        title={pending?.type === 'in' ? t.confirmIn : t.confirmOut}
        message={
          pending
            ? `${labels[pending.category]}  ${pending.type === 'in' ? '+' : '-'}${qty}  (${operator})`
            : ''
        }
        confirmLabel={t.confirm}
        cancelLabel={t.cancel}
        danger={pending?.type === 'out'}
        onCancel={() => setPending(null)}
        onConfirm={confirmStock}
      />
      <ConfirmModal
        visible={askDelete}
        title={t.confirmDelete}
        confirmLabel={t.delete}
        cancelLabel={t.cancel}
        danger
        onCancel={() => setAskDelete(false)}
        onConfirm={async () => {
          setAskDelete(false);
          await deleteProduct(product.id);
          router.back();
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f3f4f6' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  name: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  line: { fontSize: 16, color: '#374151', marginBottom: 4 },
  red: { color: '#dc2626', fontWeight: '700' },
  note: { marginTop: 8, color: '#6b7280' },
  section: { fontSize: 18, fontWeight: '800', marginBottom: 10 },
  label: { fontSize: 14, fontWeight: '700', marginBottom: 6, marginTop: 8 },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  err: { color: '#dc2626', marginTop: 8, fontWeight: '600' },
  catBlock: { marginTop: 12 },
  catLabel: { fontSize: 15, fontWeight: '700', marginBottom: 8 },
  rowBtns: { flexDirection: 'row', gap: 10 },
  action: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  green: { backgroundColor: '#16a34a' },
  redBtn: { backgroundColor: '#dc2626' },
  gray: { backgroundColor: '#e5e7eb' },
  whiteText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  grayText: { color: '#111', fontWeight: '700', fontSize: 16 },
  empty: { textAlign: 'center', marginTop: 40, color: '#6b7280' },
});
