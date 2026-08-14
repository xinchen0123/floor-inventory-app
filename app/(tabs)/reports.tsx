import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useApp } from '@/context/AppContext';

export default function ReportsScreen() {
  const { t, logs, ready } = useApp();

  const { year, month, monthly, current } = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const monthly = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      floor: 0,
      accessory: 0,
    }));
    for (const log of logs) {
      if (log.type !== 'out') continue;
      const d = new Date(log.time);
      if (Number.isNaN(d.getTime()) || d.getFullYear() !== year) continue;
      const qty = Number(log.qty) || 0;
      const idx = d.getMonth();
      if (log.category === 'main') monthly[idx].floor += qty;
      else monthly[idx].accessory += qty;
    }
    return { year, month, monthly, current: monthly[month] };
  }, [logs]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Text style={styles.company}>{t.company}</Text>
      <Text style={styles.kicker}>
        {year} · {t.thisMonth} {month + 1}月
      </Text>
      <View style={styles.bigRow}>
        <View style={[styles.bigCard, { marginRight: 10 }]}>
          <Text style={styles.bigLabel}>{t.floorOut}</Text>
          <Text style={styles.bigNum}>{current.floor}</Text>
        </View>
        <View style={styles.bigCard}>
          <Text style={styles.bigLabel}>{t.accessoryOut}</Text>
          <Text style={styles.bigNum}>{current.accessory}</Text>
        </View>
      </View>
      {!ready ? <Text style={styles.empty}>{t.loading}</Text> : null}
      {monthly.map((row) => (
        <View key={row.month} style={[styles.row, row.month === month + 1 && styles.rowNow]}>
          <Text style={styles.month}>{row.month}月</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.out}>
              {t.floorOut}  {row.floor}
            </Text>
            <Text style={styles.acc}>
              {t.accessoryOut}  {row.accessory}
            </Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f3f4f6' },
  company: { fontSize: 20, fontWeight: '800', color: '#166534' },
  kicker: { fontSize: 15, color: '#6b7280', marginTop: 4, marginBottom: 14, fontWeight: '600' },
  bigRow: { flexDirection: 'row', marginBottom: 16 },
  bigCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    minHeight: 110,
    justifyContent: 'center',
  },
  bigLabel: { fontSize: 14, fontWeight: '700', color: '#6b7280' },
  bigNum: { fontSize: 36, fontWeight: '800', color: '#166534', marginTop: 6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
  },
  rowNow: { borderWidth: 2, borderColor: '#16a34a' },
  month: { width: 48, fontSize: 18, fontWeight: '800', color: '#111' },
  out: { fontSize: 15, fontWeight: '700', color: '#111' },
  acc: { fontSize: 14, color: '#6b7280', marginTop: 2, fontWeight: '600' },
  empty: { textAlign: 'center', marginVertical: 12, color: '#6b7280' },
});
