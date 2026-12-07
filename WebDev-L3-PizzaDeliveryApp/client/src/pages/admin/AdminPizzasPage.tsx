import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { PizzaArtwork } from '@/assets/pizzaArtwork';
import { Badge, Button, Card, Spinner } from '@/components/common';
import { PizzaFormModal } from '@/components/admin';
import {
  createPizzaThunk,
  deletePizzaThunk,
  fetchPizzasThunk,
  updatePizzaThunk,
} from '@/features/pizza/pizzaSlice';
import { fetchInventoryThunk } from '@/features/inventory/inventorySlice';
import { useToast } from '@/context';
import { useAppDispatch, useAppSelector } from '@/store';
import { formatCurrency } from '@/utils/currency';
import { CATEGORY_LABELS } from '@/utils/constants';
import type { Pizza, PizzaFormPayload } from '@/types';

export function AdminPizzasPage() {
  const dispatch = useAppDispatch();
  const { pizzas, loading } = useAppSelector((s) => s.pizza);
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Pizza | null>(null);

  useEffect(() => {
    if (pizzas.length === 0) {
      dispatch(fetchPizzasThunk());
    }
  }, [pizzas.length, dispatch]);

  const handleSave = async (payload: PizzaFormPayload) => {
    if (editing) {
      await dispatch(updatePizzaThunk({ id: editing.id, payload }));
      showToast({ title: `${payload.name} updated`, variant: 'success' });
    } else {
      await dispatch(createPizzaThunk(payload));
      dispatch(fetchInventoryThunk());
      showToast({
        title: `${payload.name} added to menu`,
        description: 'Signature pizza published and matching ingredient stock restocked (+20).',
        variant: 'success',
      });
    }
  };

  const handleDelete = async (pizza: Pizza) => {
    await dispatch(deletePizzaThunk(pizza.id));
    showToast({ title: `Removed ${pizza.name}`, variant: 'info' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900 dark:text-white">
            Signature Pizza Catalog
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Create, edit, or toggle availability of signature menu pizzas.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          leftIcon={<Plus className="h-4 w-4" />}
        >
          Add Signature Pizza
        </Button>
      </div>

      {loading && pizzas.length === 0 ? (
        <Spinner label="Loading pizza catalog..." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {pizzas.map((pizza) => (
            <Card key={pizza.id} className="flex flex-col justify-between p-5">
              <div className="flex items-start gap-4">
                <div className="h-20 w-20 shrink-0 rounded-2xl bg-amber-50 p-2 dark:bg-stone-800">
                  <PizzaArtwork artworkKey={pizza.artworkKey} imageUrl={pizza.imageUrl} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display truncate text-base font-bold">{pizza.name}</h3>
                    <span className="text-sm font-extrabold text-orange-600">
                      {formatCurrency(pizza.basePrice)}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    <Badge variant="neutral">{CATEGORY_LABELS[pizza.category]}</Badge>
                    <Badge variant={pizza.isAvailable ? 'green' : 'red'}>
                      {pizza.isAvailable ? 'Active' : 'Paused'}
                    </Badge>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs text-stone-500">{pizza.description}</p>
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-2 border-t border-stone-100 pt-3 dark:border-stone-800">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditing(pizza);
                    setModalOpen(true);
                  }}
                  leftIcon={<Pencil className="h-3.5 w-3.5" />}
                >
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(pizza)}
                  className="text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                  leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <PizzaFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingPizza={editing}
        onSubmit={handleSave}
      />
    </div>
  );
}
