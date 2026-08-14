import { router } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useApp } from '@/context/AppContext';

export default function NewProductScreen() {
  const { t, unlocked, addProduct } = useApp();
  const [name, setName] = useState('');
  const [qty, setQty] = useState('');
  const [note, setNote] = useState('');
  const [unit, setUnit] = useState('包');
  const [sqft, setSqft] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!unlocked) {
      router.push('/admin');
      return;
    }
    if (!name.trim() || !qty) {
      setErr(t.required);
      return;
    }
    setBusy(true);
    try {
      await addProduct({
        name: name.trim(),
        stock: parseInt(qty, 10) || 0,
        edgeStock: 0,
        stairStock: 0,
        tMolding: 0,
        reducer: 0,
        endCap: 0,
        stairNose: 0,
        quarterRound: 0,
        note: note.trim(),
        unit: unit.trim() || '包',
        sqftPerUnit: parseFloat(sqft) || 0,
        createdTime: Date.now(),
      });
      router.back();
    } catch (e: any) {
      setErr(e.message || 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: 16 }}>
      <Field label={t.name} value={name} onChange={setName} />
      <Field label={t.qty} value={qty} onChange={setQty} keyboard="numeric" />
      <Field label={t.note} value={note} onChange={setNote} />
      <Field label={t.unit} value={unit} onChange={setUnit} />
      <Field label={t.sqft} value={sqft} onChange={setSqft} keyboard="numeric" />
      {err ? <Text style={styles.err}>{err}</Text> : null}
      <Pressable style={styles.btn} onPress={submit} disabled={busy}>
        <Text style={styles.btnText}>{t.addProduct}</Text>
      </Pressable>
    </ScrollView>
  );
}

function Field({
  label,
  value,
  onChange,
  keyboard,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  keyboard?: 'numeric';
}) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        keyboardType={keyboard || 'default'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  label: { fontSize: 15, fontWeight: '700', marginBottom: 6, color: '#111' },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  err: { color: '#dc2626', marginBottom: 8 },
  btn: {
    minHeight: 52,
    backgroundColor: '#16a34a',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '800' },
});
