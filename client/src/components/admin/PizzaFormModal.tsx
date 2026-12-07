import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { RotateCcw, Upload } from 'lucide-react';
import { PizzaArtwork } from '@/assets/pizzaArtwork';
import { Button, Input, Modal } from '@/components/common';
import { CATEGORY_LABELS } from '@/utils/constants';
import type { Pizza, PizzaCategory, PizzaFormPayload } from '@/types';

interface PizzaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingPizza: Pizza | null;
  onSubmit: (payload: PizzaFormPayload) => Promise<void>;
}

const CATEGORIES: PizzaCategory[] = ['CLASSIC', 'GOURMET', 'SPICY', 'VEGGIE', 'MEAT_LOVERS'];
const ARTWORK_KEYS = ['margherita', 'pepperoni', 'truffle', 'diavola', 'pesto', 'bbq'];

function compressImageToDataUrl(file: File, maxSize = 600): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function PizzaFormModal({
  isOpen,
  onClose,
  editingPizza,
  onSubmit,
}: PizzaFormModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<PizzaCategory>('CLASSIC');
  const [basePrice, setBasePrice] = useState('16.50');
  const [prepTimeMinutes, setPrepTimeMinutes] = useState('18');
  const [calories, setCalories] = useState('840');
  const [isVegetarian, setIsVegetarian] = useState(true);
  const [isSpicy, setIsSpicy] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const [artworkKey, setArtworkKey] = useState('margherita');
  const [imageUrl, setImageUrl] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [baseIng, setBaseIng] = useState('Neapolitan Sourdough');
  const [sauceIng, setSauceIng] = useState('San Marzano Marinara');
  const [cheeseIng, setCheeseIng] = useState('Fior di Latte Mozzarella');
  const [toppingsText, setToppingsText] = useState('Fresh Basil');
  const [uploadError, setUploadError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setUploadError('');
    if (editingPizza) {
      setName(editingPizza.name);
      setDescription(editingPizza.description);
      setCategory(editingPizza.category);
      setBasePrice(String(editingPizza.basePrice));
      setPrepTimeMinutes(String(editingPizza.prepTimeMinutes));
      setCalories(String(editingPizza.calories));
      setIsVegetarian(editingPizza.isVegetarian);
      setIsSpicy(editingPizza.isSpicy);
      setIsAvailable(editingPizza.isAvailable);
      setArtworkKey(editingPizza.artworkKey);
      setImageUrl(editingPizza.imageUrl ?? '');
      setTagsText(editingPizza.tags.join(', '));
      setBaseIng(editingPizza.defaultIngredients.base);
      setSauceIng(editingPizza.defaultIngredients.sauce);
      setCheeseIng(editingPizza.defaultIngredients.cheese);
      setToppingsText(editingPizza.defaultIngredients.toppings.join(', '));
    } else {
      setName('');
      setDescription('');
      setCategory('CLASSIC');
      setBasePrice('16.50');
      setPrepTimeMinutes('18');
      setCalories('840');
      setIsVegetarian(true);
      setIsSpicy(false);
      setIsAvailable(true);
      setArtworkKey('margherita');
      setImageUrl('');
      setTagsText('Artisan');
      setBaseIng('Neapolitan Sourdough');
      setSauceIng('San Marzano Marinara');
      setCheeseIng('Fior di Latte Mozzarella');
      setToppingsText('Fresh Basil');
    }
  }, [editingPizza, isOpen]);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setImageUrl(dataUrl);
    } catch (err) {
      setUploadError((err as Error).message);
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const tags = tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const toppings = toppingsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        category,
        basePrice: Number(basePrice) || 15,
        prepTimeMinutes: Number(prepTimeMinutes) || 18,
        calories: Number(calories) || 800,
        isVegetarian,
        isSpicy,
        isAvailable,
        tags,
        defaultIngredients: {
          base: baseIng.trim() || 'Neapolitan Sourdough',
          sauce: sauceIng.trim() || 'San Marzano Marinara',
          cheese: cheeseIng.trim() || 'Fior di Latte Mozzarella',
          toppings,
        },
        artworkKey,
        imageUrl: imageUrl.trim() || undefined,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingPizza ? `Edit ${editingPizza.name}` : 'Add Signature Pizza'}
      subtitle="Full CRUD — changes publish immediately to the customer storefront."
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Image Editor Section */}
        <div className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-stone-50/70 p-4 sm:flex-row sm:items-center dark:border-stone-800 dark:bg-stone-950/50">
          <div className="mx-auto h-24 w-24 shrink-0 rounded-2xl bg-amber-50 p-1.5 shadow-2xs sm:mx-0 dark:bg-stone-800">
            <PizzaArtwork artworkKey={artworkKey} imageUrl={imageUrl || undefined} />
          </div>

          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                leftIcon={<Upload className="h-3.5 w-3.5" />}
              >
                Upload New Image
              </Button>
              {imageUrl && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setImageUrl('')}
                  leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                >
                  Use Preset Image
                </Button>
              )}
            </div>

            <Input
              label="Or Paste Custom Image URL"
              value={imageUrl.startsWith('data:') ? '' : imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder={
                imageUrl.startsWith('data:')
                  ? 'Uploaded custom image active (paste URL to replace)'
                  : 'https://example.com/my-pizza.jpg'
              }
            />
            {uploadError && <p className="text-xs font-medium text-red-600">{uploadError}</p>}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label="Pizza Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Quattro Formaggi Bianca"
          />
          <Input
            label="Tags (comma-separated)"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="Bestseller, 72h Dough"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold tracking-wide text-stone-700 uppercase dark:text-stone-300">
            Description
          </label>
          <textarea
            required
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-orange-500 focus:outline-none dark:border-stone-700 dark:bg-stone-950"
            placeholder="Describe dough, sauce, cheeses, and toppings..."
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold tracking-wide text-stone-700 uppercase dark:text-stone-300">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as PizzaCategory)}
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm dark:border-stone-700 dark:bg-stone-950"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold tracking-wide text-stone-700 uppercase dark:text-stone-300">
              Preset Photo Style
            </label>
            <select
              value={artworkKey}
              onChange={(e) => setArtworkKey(e.target.value)}
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm capitalize dark:border-stone-700 dark:bg-stone-950"
            >
              {ARTWORK_KEYS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Input
            label="Base Price ($)"
            type="number"
            step="0.1"
            min="5"
            required
            value={basePrice}
            onChange={(e) => setBasePrice(e.target.value)}
          />
          <Input
            label="Bake (mins)"
            type="number"
            min="5"
            required
            value={prepTimeMinutes}
            onChange={(e) => setPrepTimeMinutes(e.target.value)}
          />
          <Input
            label="Calories"
            type="number"
            min="200"
            required
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
          />
        </div>

        {/* Default Ingredients */}
        <div className="grid gap-3 border-t border-stone-200 pt-4 sm:grid-cols-2 dark:border-stone-800">
          <Input
            label="Crust Base"
            value={baseIng}
            onChange={(e) => setBaseIng(e.target.value)}
          />
          <Input
            label="Sauce"
            value={sauceIng}
            onChange={(e) => setSauceIng(e.target.value)}
          />
          <Input
            label="Cheese"
            value={cheeseIng}
            onChange={(e) => setCheeseIng(e.target.value)}
          />
          <Input
            label="Toppings (comma-separated)"
            value={toppingsText}
            onChange={(e) => setToppingsText(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-4 pt-1 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isVegetarian}
              onChange={(e) => setIsVegetarian(e.target.checked)}
              className="h-4 w-4 accent-orange-600"
            />
            Vegetarian
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isSpicy}
              onChange={(e) => setIsSpicy(e.target.checked)}
              className="h-4 w-4 accent-orange-600"
            />
            Spicy
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
              className="h-4 w-4 accent-orange-600"
            />
            Available for Order
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={saving}>
            {editingPizza ? 'Save Changes' : 'Create Pizza'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
