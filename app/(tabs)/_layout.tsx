import { Ionicons } from '@expo/vector-icons';
import { Tabs, router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { useApp } from '@/context/AppContext';

function HeaderRight() {
  const { t, lang, toggleLang, unlocked, lock } = useApp();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginRight: 8 }}>
      <Pressable
        onPress={toggleLang}
        style={{
          minHeight: 40,
          paddingHorizontal: 10,
          justifyContent: 'center',
          borderRadius: 8,
          backgroundColor: '#f3f4f6',
        }}>
        <Text style={{ fontWeight: '700', fontSize: 14 }}>
          {lang === 'zh' ? 'EN' : '中文'}
        </Text>
      </Pressable>
      <Pressable
        onPress={() => (unlocked ? lock() : router.push('/admin'))}
        style={{
          minHeight: 40,
          paddingHorizontal: 10,
          justifyContent: 'center',
          borderRadius: 8,
          backgroundColor: unlocked ? '#dcfce7' : '#fee2e2',
        }}>
        <Text style={{ fontWeight: '700', fontSize: 13, color: unlocked ? '#166534' : '#991b1b' }}>
          {unlocked ? t.lock : t.unlock}
        </Text>
      </Pressable>
    </View>
  );
}

function CompanyTitle() {
  const { t } = useApp();
  return (
    <Text
      style={{
        fontWeight: '800',
        fontSize: 18,
        color: '#166534',
        textAlign: 'center',
      }}>
      {t.company}
    </Text>
  );
}

export default function TabLayout() {
  const { t } = useApp();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#166534',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarLabelStyle: { fontSize: 13, fontWeight: '800' },
        tabBarStyle: { minHeight: 62, paddingTop: 4, paddingBottom: 6 },
        headerTitleStyle: { fontWeight: '800' },
        headerRight: () => <HeaderRight />,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t.company,
          tabBarLabel: t.tabGoods,
          headerTitle: () => <CompanyTitle />,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="cube-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: t.tabOrder,
          tabBarLabel: t.tabOrder,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="receipt-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="logs"
        options={{
          title: t.tabLogs,
          tabBarLabel: t.tabLogs,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="clipboard-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="reports"
        options={{
          title: t.tabReport,
          tabBarLabel: t.tabReport,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="bar-chart-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
