import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import ConfirmModal from '@/components/ConfirmModal';
import { useApp } from '@/context/AppContext';
import { thicknessLabel, type Product } from '@/lib/types';

export default function OrdersScreen() {
  const { t, products, orders, unlocked, addOrder, updateOrder, deleteOrder } = useApp();
  const [mode, setMode] = useState<'create' | 'list'>('create');
  const [customer, setCustomer] = useState('');
  const [sales, setSales] = useState('');
  const [note, setNote] = useState('');
  const [q, setQ] = useState('');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState('');
  const [removeId, setRemoveId] = useState<string | null>(null);

  const requireAdmin = () => {
    if (!unlocked) {
      router.push('/admin');
      return false;
    }
    return true;
  };

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return products;
    return products.filter(
      (p) =>
        (p.name || '').toLowerCase().includes(s) ||
        (p.note || '').toLowerCase().includes(s)
    );
  }, [products, q]);

  const cartLines = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const p = products.find((x) => x.id === id);
        return p ? { product: p, qty } : null;
      })
      .filter((x): x is { product: Product; qty: number } => !!x);
  }, [cart, products]);

  const cartCount = cartLines.reduce((n, l) => n + l.qty, 0);

  const addOne = (id: string) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
    setErr('');
    setOk('');
  };

  const subOne = (id: string) => {
    setCart((prev) => {
      const next = { ...prev };
      const n = (next[id] || 0) - 1;
      if (n <= 0) delete next[id];
      else next[id] = n;
      return next;
    });
  };

  const submit = async () => {
    if (!requireAdmin()) return;
    if (!customer.trim() || cartLines.length === 0) {
      setErr(t.required);
      return;
    }
    setBusy(true);
    setErr('');
    try {
      await addOrder({
        customer: customer.trim(),
        note: note.trim(),
        sales: sales.trim(),
        products: cartLines.map(({ product, qty }) => ({
          productId: product.id,
          name: product.name,
          qty,
          unit: product.unit || '',
        })),
      });
      setCart({});
      setCustomer('');
      setSales('');
      setNote('');
      setQ('');
      setOk(t.submitted);
    } catch (e: any) {
      setErr(e.message || 'error');
    } finally {
      setBusy(false);
    }
  };

  if (mode === 'list') {
    return (
      <View style={styles.screen}>
        <ModeSwitch mode={mode} setMode={setMode} t={t} />
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          ListEmptyComponent={<Text style={styles.empty}>{t.empty}</Text>}
          renderItem={({ item }) => {
            const done = item.status === 'Completed';
            return (
              <View style={styles.card}>
                <Text style={styles.time}>
                  {item.time ? new Date(item.time).toLocaleString() : ''}
                </Text>
                <Text style={styles.cust}>{item.customer}</Text>
                {item.sales ? (
                  <Text style={styles.meta}>
                    {t.sales}: {item.sales}
                  </Text>
                ) : null}
                {item.note ? <Text style={styles.meta}>{item.note}</Text> : null}
                {(item.products || []).map((line, idx) => (
                  <Text key={idx} style={styles.line}>
                    {line.name}  × {line.qty} {line.unit || ''}
                  </Text>
                ))}
                <Text style={styles.status}>
                  {t.status}: {done ? t.completed : item.status || t.pending}
                </Text>
                <View style={styles.rowBtns}>
                  {!done ? (
                    <Pressable
                      style={[styles.btn, styles.green]}
                      onPress={() => {
                        if (!requireAdmin()) return;
                        updateOrder(item.id, { status: 'Completed' });
                      }}>
                      <Text style={styles.white}>{t.complete}</Text>
                    </Pressable>
                  ) : null}
                  <Pressable
                    style={[styles.btn, styles.red]}
                    onPress={() => {
                      if (!requireAdmin()) return;
                      setRemoveId(item.id);
                    }}>
                    <Text style={styles.white}>{t.delete}</Text>
                  </Pressable>
                </View>
              </View>
            );
          }}
        />
        <ConfirmModal
          visible={!!removeId}
          title={t.confirmDeleteOrder}
          confirmLabel={t.delete}
          cancelLabel={t.cancel}
          danger
          onCancel={() => setRemoveId(null)}
          onConfirm={async () => {
            if (removeId) await deleteOrder(removeId);
            setRemoveId(null);
          }}
        />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ModeSwitch mode={mode} setMode={setMode} t={t} />
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 16 }}
        ListHeaderComponent={
          <View>
            <Text style={styles.label}>{t.customer}</Text>
            <TextInput
              style={styles.input}
              value={customer}
              onChangeText={setCustomer}
              placeholder={t.customer}
            />
            <Text style={styles.label}>{t.sales}</Text>
            <TextInput
              style={styles.input}
              value={sales}
              onChangeText={setSales}
              placeholder={t.sales}
            />
            <Text style={styles.label}>{t.orderNote}</Text>
            <TextInput
              style={styles.input}
              value={note}
              onChangeText={setNote}
              placeholder={t.note}
            />
            <TextInput
              style={[styles.input, { marginTop: 12 }]}
              value={q}
              onChangeText={setQ}
              placeholder={t.search}
              autoCapitalize="none"
            />
            <Text style={[styles.label, { marginTop: 14 }]}>{t.pickProducts}</Text>
          </View>
        }
        ListEmptyComponent={<Text style={styles.empty}>{t.empty}</Text>}
        renderItem={({ item }) => {
          const qty = cart[item.id] || 0;
          const mm = thicknessLabel(item.note);
          return (
            <Pressable
              style={styles.prod}
              onPress={() => addOne(item.id)}>
              <View style={{ flex: 1 }}>
                <Text style={styles.prodName}>{item.name}</Text>
                <Text style={styles.prodMeta}>
                  {item.stock || 0} {item.unit || ''}
                  {mm ? `  ·  ${mm}` : ''}
                </Text>
              </View>
              {qty === 0 ? (
                <View style={styles.addPill}>
                  <Text style={styles.addPillText}>+</Text>
                </View>
              ) : (
                <View style={styles.stepper}>
                  <Pressable style={styles.stepBtn} onPress={() => subOne(item.id)}>
                    <Text style={styles.stepTxt}>−</Text>
                  </Pressable>
                  <Text style={styles.stepQty}>{qty}</Text>
                  <Pressable style={styles.stepBtn} onPress={() => addOne(item.id)}>
                    <Text style={styles.stepTxt}>+</Text>
                  </Pressable>
                </View>
              )}
            </Pressable>
          );
        }}
      />
      <View style={styles.cartBar}>
        {cartLines.length === 0 ? (
          <Text style={styles.cartHint}>{t.cartEmpty}</Text>
        ) : (
          <View>
            {cartLines.slice(0, 4).map(({ product, qty }) => (
              <Text key={product.id} style={styles.cartLine}>
                {product.name}  × {qty}
              </Text>
            ))}
            {cartLines.length > 4 ? (
              <Text style={styles.cartLine}>… {cartLines.length - 4}</Text>
            ) : null}
          </View>
        )}
        {err ? <Text style={styles.err}>{err}</Text> : null}
        {ok ? <Text style={styles.ok}>{ok}</Text> : null}
        <Pressable
          style={[styles.submit, (busy || cartCount === 0) && { opacity: 0.5 }]}
          onPress={submit}
          disabled={busy || cartCount === 0}>
          <Text style={styles.submitText}>
            {t.submitOrder}  ·  {cartCount} {t.cartItems}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function ModeSwitch({
  mode,
  setMode,
  t,
}: {
  mode: 'create' | 'list';
  setMode: (m: 'create' | 'list') => void;
  t: { orderMode: string; historyMode: string };
}) {
  return (
    <View style={styles.switchRow}>
      <Pressable
        style={[styles.switchBtn, mode === 'create' && styles.switchOn]}
        onPress={() => setMode('create')}>
        <Text style={[styles.switchTxt, mode === 'create' && styles.switchTxtOn]}>
          {t.orderMode}
        </Text>
      </Pressable>
      <Pressable
        style={[styles.switchBtn, mode === 'list' && styles.switchOn]}
        onPress={() => setMode('list')}>
        <Text style={[styles.switchTxt, mode === 'list' && styles.switchTxtOn]}>
          {t.historyMode}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f3f4f6' },
  switchRow: {
    flexDirection: 'row',
    margin: 16,
    marginBottom: 0,
    backgroundColor: '#e5e7eb',
    borderRadius: 12,
    padding: 4,
  },
  switchBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchOn: { backgroundColor: '#fff' },
  switchTxt: { fontWeight: '700', color: '#6b7280', fontSize: 15 },
  switchTxtOn: { color: '#166534' },
  label: { fontSize: 13, fontWeight: '700', marginBottom: 6, marginTop: 10, color: '#374151' },
  input: {
    minHeight: 48,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  prod: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    minHeight: 64,
  },
  prodName: { fontSize: 16, fontWeight: '800', color: '#111' },
  prodMeta: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  addPill: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPillText: { fontSize: 24, color: '#166534', fontWeight: '800', marginTop: -2 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTxt: { fontSize: 22, color: '#166534', fontWeight: '800' },
  stepQty: { minWidth: 28, textAlign: 'center', fontSize: 18, fontWeight: '800' },
  cartBar: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    padding: 12,
    paddingBottom: 16,
  },
  cartHint: { textAlign: 'center', color: '#9ca3af', marginBottom: 8 },
  cartLine: { fontSize: 14, fontWeight: '600', color: '#111', marginBottom: 2 },
  submit: {
    minHeight: 52,
    backgroundColor: '#16a34a',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  submitText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  err: { color: '#dc2626', marginTop: 6, fontWeight: '600' },
  ok: { color: '#166534', marginTop: 6, fontWeight: '700' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  time: { fontSize: 12, color: '#6b7280', marginBottom: 4 },
  cust: { fontSize: 18, fontWeight: '800', color: '#111' },
  meta: { fontSize: 14, color: '#4b5563', marginTop: 2 },
  line: { fontSize: 15, marginTop: 4, color: '#111' },
  status: { marginTop: 10, fontWeight: '700' },
  rowBtns: { flexDirection: 'row', gap: 10, marginTop: 10 },
  btn: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  green: { backgroundColor: '#16a34a' },
  red: { backgroundColor: '#dc2626' },
  white: { color: '#fff', fontWeight: '800' },
  empty: { textAlign: 'center', marginTop: 40, color: '#6b7280' },
});
