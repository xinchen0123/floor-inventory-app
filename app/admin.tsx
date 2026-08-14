import { router } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useApp } from '@/context/AppContext';

export default function AdminScreen() {
  const { t, unlock } = useApp();
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');

  const onUnlock = () => {
    if (unlock(pin.trim())) {
      setErr('');
      router.back();
    } else {
      setErr(t.wrongPin);
    }
  };

  return (
    <View style={styles.screen}>
      <Text style={styles.label}>{t.pin}</Text>
      <TextInput
        style={styles.input}
        value={pin}
        onChangeText={setPin}
        placeholder={t.pinPlaceholder}
        keyboardType="number-pad"
        secureTextEntry
        maxLength={8}
      />
      {err ? <Text style={styles.err}>{err}</Text> : null}
      <Pressable style={styles.btn} onPress={onUnlock}>
        <Text style={styles.btnText}>{t.unlock}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff', padding: 24 },
  label: { fontSize: 18, fontWeight: '700', marginBottom: 10 },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 22,
    letterSpacing: 6,
  },
  err: { color: '#dc2626', marginTop: 10, fontSize: 16, fontWeight: '600' },
  btn: {
    marginTop: 20,
    minHeight: 52,
    backgroundColor: '#16a34a',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: { color: '#fff', fontSize: 18, fontWeight: '800' },
});
