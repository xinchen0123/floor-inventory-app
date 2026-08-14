import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useApp } from '@/context/AppContext';
import { parseMm, thicknessLabel, totalSqft, type Product } from '@/lib/types';

type Filter = 'all' | 'low' | 3 | 4 | 6;

function ProductRow({ item }: { item: Product }) {
  const { t } = useApp();
  const low = (item.stock || 0) < 100;
  const sqft = totalSqft(item);
  const mm = thicknessLabel(item.note);
  return (
    <Pressable style={styles.card} onPress={() => router.push(`/product/${item.id}`)}>
      <View style={styles.cardTop}>
        <View style={{ flex: 1, paddingRight: 10 }}>
          <Text style={styles.name}>{item.name}</Text>
          <View style={styles.chips}>
            {mm ? (
              <View style={styles.chip}>
                <Text style={styles.chipText}>{mm}</Text>
              </View>
            ) : null}
            {low ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{t.lowStock}</Text>
              </View>
            ) : null}
          </View>
        </View>
        <View style={styles.stockBox}>
          <Text style={[styles.stockNum, low && styles.red]}>{item.stock || 0}</Text>
          <Text style={styles.stockUnit}>{item.unit || ''}</Text>
        </View>
      </View>
      <Text style={styles.sqft}>
        {t.totalArea}: {sqft.toFixed(1)} sqft
      </Text>
    </Pressable>
  );
}

export default function ProductListScreen() {
  const { t, products, ready, error, unlocked } = useApp();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    let list = products.filter((p) => {
      if (s) {
        const hit =
          (p.name || '').toLowerCase().includes(s) ||
          (p.note || '').toLowerCase().includes(s);
        if (!hit) return false;
      }
      if (filter === 'low') return (p.stock || 0) < 100;
      if (filter === 3 || filter === 4 || filter === 6) {
        return parseMm(p.note) === filter;
      }
      return true;
    });
    list = [...list].sort((a, b) => {
      const aLow = (a.stock || 0) < 100 ? 0 : 1;
      const bLow = (b.stock || 0) < 100 ? 0 : 1;
      if (aLow !== bLow) return aLow - bLow;
      return (a.name || '').localeCompare(b.name || '', 'zh');
    });
    return list;
  }, [products, q, filter]);

  const chips: { key: Filter; label: string }[] = [
    { key: 'all', label: t.filterAll },
    { key: 'low', label: t.lowStock },
    { key: 3, label: '3mm' },
    { key: 4, label: '4mm' },
    { key: 6, label: '6mm' },
  ];

  return (
    <View style={styles.screen}>
      <View style={styles.headerBlock}>
        <Text style={styles.company}>{t.company}</Text>
        <Text style={styles.title}>{t.title}</Text>
      </View>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.search}
          placeholder={t.search}
          value={q}
          onChangeText={setQ}
          autoCapitalize="none"
        />
        {unlocked ? (
          <Pressable style={styles.addBtn} onPress={() => router.push('/product/new')}>
            <Ionicons name="add" size={26} color="#fff" />
          </Pressable>
        ) : null}
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}>
        {chips.map((c) => {
          const on = filter === c.key;
          return (
            <Pressable
              key={String(c.key)}
              onPress={() => setFilter(c.key)}
              style={[styles.filterChip, on && styles.filterOn]}>
              <Text style={[styles.filterText, on && styles.filterTextOn]}>{c.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {error ? <Text style={styles.err}>{error}</Text> : null}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 40, paddingTop: 8 }}
        ListEmptyComponent={
          <Text style={styles.empty}>{ready ? t.empty : t.loading}</Text>
        }
        renderItem={({ item }) => <ProductRow item={item} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f3f4f6' },
  headerBlock: { paddingHorizontal: 16, paddingTop: 8 },
  company: { fontSize: 20, fontWeight: '800', color: '#166534' },
  title: { fontSize: 15, fontWeight: '600', color: '#6b7280', marginTop: 2 },
  searchRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 12,
    alignItems: 'center',
  },
  search: {
    flex: 1,
    minHeight: 48,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  addBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#16a34a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRow: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4, gap: 8 },
  filterChip: {
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    justifyContent: 'center',
  },
  filterOn: { backgroundColor: '#166534', borderColor: '#166534' },
  filterText: { fontWeight: '700', color: '#374151', fontSize: 14 },
  filterTextOn: { color: '#fff' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ececec',
  },
  cardTop: { flexDirection: 'row', alignItems: 'center' },
  name: { fontSize: 18, fontWeight: '800', color: '#111' },
  chips: { flexDirection: 'row', gap: 6, marginTop: 8, flexWrap: 'wrap' },
  chip: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  chipText: { color: '#166534', fontWeight: '800', fontSize: 13 },
  badge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeText: { color: '#dc2626', fontWeight: '800', fontSize: 13 },
  stockBox: { alignItems: 'flex-end', minWidth: 72 },
  stockNum: { fontSize: 32, fontWeight: '800', color: '#111', lineHeight: 36 },
  stockUnit: { fontSize: 13, color: '#6b7280', fontWeight: '600' },
  red: { color: '#dc2626' },
  sqft: { marginTop: 8, fontSize: 13, color: '#6b7280' },
  empty: { textAlign: 'center', marginTop: 40, color: '#6b7280', fontSize: 16 },
  err: { color: '#dc2626', paddingHorizontal: 16, paddingTop: 8 },
});
