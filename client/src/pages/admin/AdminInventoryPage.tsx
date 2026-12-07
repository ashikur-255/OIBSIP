import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { Button, Input, Modal, Spinner } from '@/components/common';
import { InventoryTable, LowStockAlertBanner } from '@/components/admin';
import {
  createInventoryItemThunk,
  fetchInventoryThunk,
  updateInventoryItemThunk,
} from '@/features/inventory/inventorySlice';
import { useToast } from '@/context';
import { useAppDispatch, useAppSelector } from '@/store';
import { cn } from '@/utils/cn';
import type { IngredientCategory } from '@/types';

const CATEGORIES: (IngredientCategory | 'ALL')[] = [
  'ALL',
  'BASE',
  'SAUCE',
  'CHEESE',
  'VEGGIE',
  'MEAT',
];

export function AdminInventoryPage() {
  const dispatch = useAppDispatch();
  const { items, alerts, loading } = useAppSelector((s) => s.inventory);
  const { showToast } = useToast();

  const [category, setCategory] = useState<IngredientCategory | 'ALL'>('ALL');
  const [modalOpen, setModalOpen] = useState(false);

  // Add ingredient form
  const [name, setName] = useState('');
  const [newCat, setNewCat] = useState<IngredientCategory>('VEGGIE');
  const [stock, setStock] = useState('40');
  const [threshold, setThreshold] = useState('20');
  const [retailPrice, setRetailPrice] = useState('1.75');

  useEffect(() => {
    dispatch(fetchInventoryThunk());
  }, [dispatch]);

  const filtered = useMemo(
    () => (category === 'ALL' ? items : items.filter((i) => i.category === category)),
    [items, category]
  );

  const handleAdjustStock = async (id: string, delta: number) => {
    const res = await dispatch(updateInventoryItemThunk({ id, payload: { delta } }));
    if (updateInventoryItemThunk.fulfilled.match(res)) {
      showToast({
        title: `${res.payload.item.name} updated`,
        description: `Stock level is now ${res.payload.item.stock} ${res.payload.item.unit}.`,
        variant: 'success',
      });
    }
  };

  const handleAddIngredient = async (e: FormEvent) => {
    e.preventDefault();
    const res = await dispatch(
      createInventoryItemThunk({
        name: name.trim(),
        category: newCat,
        stock: Number(stock) || 30,
        unit: newCat === 'BASE' ? 'dough balls' : 'portions',
        threshold: Number(threshold) || 20,
        unitCost: 0.75,
        retailPrice: Number(retailPrice) || 1.5,
        calories: 45,
        isVegetarian: newCat !== 'MEAT',
        colorHex: '#EA580C',
        description: 'Freshly stocked kitchen ingredient.',
      })
    );
    if (createInventoryItemThunk.fulfilled.match(res)) {
      showToast({ title: 'Ingredient added to inventory', variant: 'success' });
      setName('');
      setModalOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900 dark:text-white">
            Ingredient Inventory
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Track bases, sauces, cheeses, veggies, and meats. Stock automatically deducts on new
            orders.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
          Add Ingredient
        </Button>
      </div>

      <LowStockAlertBanner alerts={alerts} showLink={false} />

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={cn(
              'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
              category === cat
                ? 'bg-stone-900 text-white dark:bg-orange-600'
                : 'bg-white text-stone-600 hover:bg-stone-100 dark:bg-stone-900 dark:text-stone-300'
            )}
          >
            {cat === 'ALL' ? 'All Categories' : cat}
          </button>
        ))}
      </div>

      {loading && items.length === 0 ? (
        <Spinner label="Loading pantry inventory..." />
      ) : (
        <InventoryTable items={filtered} onAdjustStock={handleAdjustStock} />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Kitchen Ingredient"
        subtitle="Becomes available in the Custom Pizza Studio immediately."
      >
        <form onSubmit={handleAddIngredient} className="space-y-4">
          <Input
            label="Ingredient Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Sun-Dried Tomatoes"
          />
          <div>
            <label className="mb-1.5 block text-xs font-semibold tracking-wide text-stone-700 uppercase dark:text-stone-300">
              Category
            </label>
            <select
              value={newCat}
              onChange={(e) => setNewCat(e.target.value as IngredientCategory)}
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm dark:border-stone-700 dark:bg-stone-950"
            >
              <option value="BASE">BASE</option>
              <option value="SAUCE">SAUCE</option>
              <option value="CHEESE">CHEESE</option>
              <option value="VEGGIE">VEGGIE</option>
              <option value="MEAT">MEAT</option>
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Initial Stock"
              type="number"
              required
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />
            <Input
              label="Threshold"
              type="number"
              required
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
            />
            <Input
              label="Retail ($)"
              type="number"
              step="0.1"
              required
              value={retailPrice}
              onChange={(e) => setRetailPrice(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Ingredient</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
