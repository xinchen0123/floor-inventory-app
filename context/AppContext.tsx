import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
} from 'firebase/firestore';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { db, logsCol, ordersCol, productsCol } from '@/lib/firebase';
import { translations, type Lang } from '@/lib/i18n';
import {
  CATEGORY_FIELD,
  type Order,
  type OrderLine,
  type Product,
  type StockCategory,
  type StockLog,
} from '@/lib/types';

const ADMIN_PIN = '0531';
const LANG_KEY = 'lang';

type AppContextValue = {
  lang: Lang;
  t: (typeof translations)[Lang];
  toggleLang: () => void;
  unlocked: boolean;
  unlock: (pin: string) => boolean;
  lock: () => void;
  products: Product[];
  logs: StockLog[];
  orders: Order[];
  ready: boolean;
  error: string | null;
  applyStock: (
    product: Product,
    type: 'in' | 'out',
    category: StockCategory,
    qty: number,
    operator: string
  ) => Promise<void>;
  addProduct: (data: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: string, data: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addOrder: (data: {
    customer: string;
    note: string;
    sales: string;
    products: (OrderLine & { productId?: string })[];
  }) => Promise<void>;
  updateOrder: (id: string, data: Partial<Order>) => Promise<void>;
  deleteOrder: (id: string) => Promise<void>;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>('zh');
  const [unlocked, setUnlocked] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [logs, setLogs] = useState<StockLog[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(LANG_KEY).then((v) => {
      if (v === 'en' || v === 'zh') setLang(v);
    });
  }, []);

  const toggleLang = useCallback(() => {
    setLang((prev) => {
      const next = prev === 'zh' ? 'en' : 'zh';
      AsyncStorage.setItem(LANG_KEY, next).catch(() => {});
      return next;
    });
  }, []);

  useEffect(() => {
    const unsubP = onSnapshot(
      productsCol,
      (snap) => {
        setProducts(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }))
        );
        setReady(true);
        setError(null);
      },
      (e) => {
        setError(e.message);
        setReady(true);
      }
    );
    const unsubL = onSnapshot(logsCol, (snap) => {
      const rows = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<StockLog, 'id'>),
      }));
      rows.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
      setLogs(rows);
    });
    const unsubO = onSnapshot(ordersCol, (snap) => {
      const rows = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Order, 'id'>),
      }));
      rows.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
      setOrders(rows);
    });
    return () => {
      unsubP();
      unsubL();
      unsubO();
    };
  }, []);

  const unlock = useCallback((pin: string) => {
    if (pin === ADMIN_PIN) {
      setUnlocked(true);
      return true;
    }
    return false;
  }, []);

  const lock = useCallback(() => setUnlocked(false), []);

  const applyStock = useCallback(
    async (
      product: Product,
      type: 'in' | 'out',
      category: StockCategory,
      qty: number,
      operator: string
    ) => {
      const field = CATEGORY_FIELD[category];
      const current = Number(product[field] || 0);
      const next = type === 'in' ? current + qty : current - qty;
      await updateDoc(doc(db, 'products', product.id), {
        [field]: next < 0 ? 0 : next,
      });
      await addDoc(logsCol, {
        name: product.name,
        type,
        qty,
        category,
        operator,
        unit: product.unit || '',
        time: new Date().toISOString(),
      });
    },
    []
  );

  const addProduct = useCallback(async (data: Omit<Product, 'id'>) => {
    await addDoc(productsCol, data);
  }, []);

  const updateProduct = useCallback(async (id: string, data: Partial<Product>) => {
    const { id: _id, ...rest } = data as Product;
    await updateDoc(doc(db, 'products', id), rest);
  }, []);

  const deleteProduct = useCallback(async (id: string) => {
    await deleteDoc(doc(db, 'products', id));
  }, []);

  const addOrder = useCallback(
    async (data: {
      customer: string;
      note: string;
      sales: string;
      products: (OrderLine & { productId?: string })[];
    }) => {
      const lines = data.products.map(({ name, qty, unit }) => ({
        name,
        qty,
        unit: unit || '',
      }));
      await addDoc(ordersCol, {
        customer: data.customer,
        note: data.note,
        sales: data.sales,
        products: lines,
        status: 'Pending',
        time: new Date().toISOString(),
      });
      const operator = (data.sales || data.customer || '').trim();
      const copies = products.map((p) => ({ ...p }));
      const byId = new Map(copies.map((p) => [p.id, p]));
      const byName = new Map(copies.map((p) => [p.name, p]));
      for (const line of data.products) {
        if (!line.qty) continue;
        const product =
          (line.productId ? byId.get(line.productId) : undefined) ||
          byName.get(line.name);
        if (!product) continue;
        await applyStock(product, 'out', 'main', line.qty, operator);
        product.stock = Math.max(0, (product.stock || 0) - line.qty);
      }
    },
    [products, applyStock]
  );

  const updateOrderFn = useCallback(async (id: string, data: Partial<Order>) => {
    const { id: _id, ...rest } = data as Order;
    await updateDoc(doc(db, 'orders', id), rest);
  }, []);

  const deleteOrderFn = useCallback(async (id: string) => {
    await deleteDoc(doc(db, 'orders', id));
  }, []);

  const t = translations[lang];

  const value = useMemo(
    () => ({
      lang,
      t,
      toggleLang,
      unlocked,
      unlock,
      lock,
      products,
      logs,
      orders,
      ready,
      error,
      applyStock,
      addProduct,
      updateProduct,
      deleteProduct,
      addOrder,
      updateOrder: updateOrderFn,
      deleteOrder: deleteOrderFn,
    }),
    [
      lang,
      t,
      toggleLang,
      unlocked,
      unlock,
      lock,
      products,
      logs,
      orders,
      ready,
      error,
      applyStock,
      addProduct,
      updateProduct,
      deleteProduct,
      addOrder,
      updateOrderFn,
      deleteOrderFn,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
