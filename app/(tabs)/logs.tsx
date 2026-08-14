import { FlatList, StyleSheet, Text, View } from 'react-native';

import { useApp } from '@/context/AppContext';

export default function LogsScreen() {
  const { t, logs, ready } = useApp();
  return (
    <View style={styles.screen}>
      <FlatList
        data={logs}
        keyExtractor={(item, i) => item.id || String(i)}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        ListEmptyComponent={
          <Text style={styles.empty}>{ready ? t.empty : t.loading}</Text>
        }
        renderItem={({ item }) => {
          const isIn = item.type === 'in';
          return (
            <View style={styles.card}>
              <Text style={styles.time}>
                {item.time ? new Date(item.time).toLocaleString() : ''}
              </Text>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={[styles.meta, isIn ? styles.in : styles.out]}>
                {isIn ? t.typeIn : t.typeOut}  {item.qty} {item.unit || ''}  ({item.category})
              </Text>
              <Text style={styles.op}>{t.operator}: {item.operator}</Text>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f3f4f6' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  time: { fontSize: 12, color: '#6b7280', marginBottom: 4 },
  name: { fontSize: 16, fontWeight: '700', color: '#111' },
  meta: { fontSize: 15, fontWeight: '700', marginTop: 4 },
  in: { color: '#16a34a' },
  out: { color: '#dc2626' },
  op: { fontSize: 14, color: '#4b5563', marginTop: 4 },
  empty: { textAlign: 'center', marginTop: 40, color: '#6b7280', fontSize: 16 },
});
