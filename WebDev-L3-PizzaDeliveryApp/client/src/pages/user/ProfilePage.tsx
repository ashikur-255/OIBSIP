import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Camera,
  CheckCircle2,
  MapPin,
  Pencil,
  Plus,
  Star,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { Badge, Button, Card, Input, Modal } from '@/components/common';
import { updateUserProfileThunk } from '@/features/auth/authSlice';
import { useAuth } from '@/hooks';
import { useToast } from '@/context';
import { useAppDispatch } from '@/store';
import type { SavedAddress, User } from '@/types';

function compressAvatarToDataUrl(file: File, maxSize = 320): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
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
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function ProfilePage() {
  const { actor, loading } = useAuth();
  const user = actor as User | null;
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [avatarPreview, setAvatarPreview] = useState(user?.avatarUrl ?? '');

  // Address modal state
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrApartment, setAddrApartment] = useState('');
  const [addrCity, setAddrCity] = useState('Dhaka');
  const [addrState, setAddrState] = useState('Dhaka');
  const [addrZip, setAddrZip] = useState('1216');
  const [addrDefault, setAddrDefault] = useState(true);

  if (!user) return null;

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressAvatarToDataUrl(file);
      setAvatarPreview(dataUrl);
      const res = await dispatch(
        updateUserProfileThunk({ userId: user.id, updates: { avatarUrl: dataUrl } })
      );
      if (updateUserProfileThunk.fulfilled.match(res)) {
        showToast({
          title: 'Profile photo updated',
          description: 'Your new avatar is now active across your account.',
          variant: 'success',
        });
      }
    } catch (err) {
      showToast({
        title: 'Photo upload failed',
        description: (err as Error).message,
        variant: 'error',
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleRemoveAvatar = async () => {
    setAvatarPreview('');
    const res = await dispatch(
      updateUserProfileThunk({ userId: user.id, updates: { avatarUrl: '' } })
    );
    if (updateUserProfileThunk.fulfilled.match(res)) {
      showToast({ title: 'Profile photo removed', variant: 'info' });
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const res = await dispatch(
      updateUserProfileThunk({
        userId: user.id,
        updates: {
          name: name.trim(),
          phone: phone.trim(),
          avatarUrl: avatarPreview,
        },
      })
    );
    if (updateUserProfileThunk.fulfilled.match(res)) {
      showToast({
        title: 'Profile updated',
        description: 'Your personal details have been saved.',
        variant: 'success',
      });
    } else {
      showToast({
        title: 'Update failed',
        description: String(res.payload ?? 'Could not save profile.'),
        variant: 'error',
      });
    }
  };

  const openNewAddressModal = () => {
    setEditingAddressId(null);
    setAddrLabel('Home');
    setAddrStreet('');
    setAddrApartment('');
    setAddrCity('Dhaka');
    setAddrState('Dhaka');
    setAddrZip('1216');
    setAddrDefault(user.addresses.length === 0);
    setAddressModalOpen(true);
  };

  const openEditAddressModal = (addr: SavedAddress) => {
    setEditingAddressId(addr.id);
    setAddrLabel(addr.label);
    setAddrStreet(addr.street);
    setAddrApartment(addr.apartment ?? '');
    setAddrCity(addr.city);
    setAddrState(addr.state);
    setAddrZip(addr.zipCode);
    setAddrDefault(Boolean(addr.isDefault));
    setAddressModalOpen(true);
  };

  const persistAddresses = async (nextAddresses: SavedAddress[], successMsg: string) => {
    const res = await dispatch(
      updateUserProfileThunk({
        userId: user.id,
        updates: { addresses: nextAddresses },
      })
    );
    if (updateUserProfileThunk.fulfilled.match(res)) {
      showToast({ title: successMsg, variant: 'success' });
    } else {
      showToast({
        title: 'Address update failed',
        description: String(res.payload ?? 'Could not save address.'),
        variant: 'error',
      });
    }
  };

  const handleSaveAddress = async (e: FormEvent) => {
    e.preventDefault();
    const newEntry: SavedAddress = {
      id: editingAddressId ?? `addr-${Date.now()}`,
      label: addrLabel.trim() || 'Home',
      street: addrStreet.trim(),
      apartment: addrApartment.trim() || undefined,
      city: addrCity.trim(),
      state: addrState.trim(),
      zipCode: addrZip.trim(),
      isDefault: addrDefault,
    };

    let updated = editingAddressId
      ? user.addresses.map((a) => (a.id === editingAddressId ? newEntry : a))
      : [...user.addresses, newEntry];

    if (addrDefault) {
      updated = updated.map((a) => ({ ...a, isDefault: a.id === newEntry.id }));
    } else if (updated.length > 0 && !updated.some((a) => a.isDefault)) {
      updated[0] = { ...updated[0], isDefault: true };
    }

    setAddressModalOpen(false);
    await persistAddresses(
      updated,
      editingAddressId ? 'Address updated!' : 'New address added!'
    );
  };

  const handleSetDefaultAddress = async (id: string) => {
    const updated = user.addresses.map((a) => ({ ...a, isDefault: a.id === id }));
    await persistAddresses(updated, 'Default delivery address updated');
  };

  const handleDeleteAddress = async (id: string) => {
    let updated = user.addresses.filter((a) => a.id !== id);
    if (updated.length > 0 && !updated.some((a) => a.isDefault)) {
      updated = updated.map((a, idx) => (idx === 0 ? { ...a, isDefault: true } : a));
    }
    await persistAddresses(updated, 'Address removed');
  };

  const currentAvatar = avatarPreview || user.avatarUrl;

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Profile Hero Card */}
      <Card className="flex flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-5">
          <div className="relative">
            {currentAvatar ? (
              <img
                src={currentAvatar}
                alt={user.name}
                className="h-20 w-20 rounded-full object-cover shadow-sm ring-4 ring-orange-100 dark:ring-orange-950/60"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-600 text-2xl font-bold text-white shadow-sm ring-4 ring-orange-100 dark:ring-orange-950/60">
                {getInitials(user.name)}
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute -right-1 -bottom-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-stone-900 text-white shadow-sm transition hover:bg-orange-600 dark:border-stone-900"
              title="Change profile photo"
              aria-label="Change profile photo"
            >
              <Camera className="h-3.5 w-3.5" />
            </button>
          </div>

          <div>
            <h1 className="font-display text-2xl font-bold text-stone-900 sm:text-3xl dark:text-white">
              {user.name}
            </h1>
            <p className="text-sm text-stone-500">{user.email}</p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                leftIcon={<Camera className="h-3.5 w-3.5" />}
              >
                {currentAvatar ? 'Change Photo' : 'Upload Photo'}
              </Button>
              {currentAvatar && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={handleRemoveAvatar}
                  className="text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                  leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                >
                  Remove
                </Button>
              )}
            </div>
          </div>
        </div>

        <Badge variant={user.isVerified ? 'green' : 'amber'}>
          <CheckCircle2 className="h-3.5 w-3.5" />
          {user.isVerified ? 'Verified Account' : 'Pending Verification'}
        </Badge>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-6">
          <div className="mb-4 flex items-center gap-2">
            <UserIcon className="h-5 w-5 text-orange-600" />
            <h2 className="font-display text-lg font-bold">Personal Details</h2>
          </div>
          <form onSubmit={handleSave} className="space-y-4">
            <Input
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
            <Button type="submit" isLoading={loading}>
              Save Profile
            </Button>
          </form>
        </Card>

        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-orange-600" />
              <h2 className="font-display text-lg font-bold">Saved Addresses</h2>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={openNewAddressModal}
              leftIcon={<Plus className="h-3.5 w-3.5" />}
            >
              Add Address
            </Button>
          </div>

          {user.addresses.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-200 p-5 text-center dark:border-stone-800">
              <p className="text-sm text-stone-500">
                No saved addresses yet. Add your home or office address for 1-click checkout.
              </p>
              <Button
                type="button"
                size="sm"
                className="mt-3"
                onClick={openNewAddressModal}
                leftIcon={<Plus className="h-3.5 w-3.5" />}
              >
                Add First Address
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {user.addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="rounded-xl border border-stone-200 p-3.5 text-xs dark:border-stone-800"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-stone-900 dark:text-white">
                        {addr.label}
                      </span>
                      {addr.isDefault && <Badge variant="orange">Default</Badge>}
                    </div>
                    <div className="flex items-center gap-1">
                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() => handleSetDefaultAddress(addr.id)}
                          className="cursor-pointer rounded-lg p-1.5 text-stone-400 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-stone-800"
                          title="Set as default"
                          aria-label={`Set ${addr.label} as default`}
                        >
                          <Star className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditAddressModal(addr)}
                        className="cursor-pointer rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800"
                        title="Edit address"
                        aria-label={`Edit ${addr.label}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="cursor-pointer rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                        title="Delete address"
                        aria-label={`Delete ${addr.label}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-1 text-stone-600 dark:text-stone-400">
                    {addr.street}
                    {addr.apartment && `, ${addr.apartment}`}
                  </p>
                  <p className="text-stone-500">
                    {addr.city}, {addr.state} {addr.zipCode}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Add / Edit Address Modal */}
      <Modal
        isOpen={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        title={editingAddressId ? 'Edit Delivery Address' : 'Add Delivery Address'}
        subtitle="Automatically pre-filled at Checkout when marked as default."
      >
        <form onSubmit={handleSaveAddress} className="space-y-4">
          <Input
            label="Label (e.g. Home, Office)"
            required
            value={addrLabel}
            onChange={(e) => setAddrLabel(e.target.value)}
            placeholder="Home"
          />
          <Input
            label="Street Address"
            required
            value={addrStreet}
            onChange={(e) => setAddrStreet(e.target.value)}
            placeholder="Mirpur-10, Road 4, House 12"
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Apartment / Floor"
              value={addrApartment}
              onChange={(e) => setAddrApartment(e.target.value)}
              placeholder="Flat 4B"
            />
            <Input
              label="ZIP / Postal Code"
              required
              value={addrZip}
              onChange={(e) => setAddrZip(e.target.value)}
              placeholder="1216"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="City"
              required
              value={addrCity}
              onChange={(e) => setAddrCity(e.target.value)}
              placeholder="Dhaka"
            />
            <Input
              label="State / Division"
              required
              value={addrState}
              onChange={(e) => setAddrState(e.target.value)}
              placeholder="Dhaka"
            />
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={addrDefault}
              onChange={(e) => setAddrDefault(e.target.checked)}
              className="h-4 w-4 accent-orange-600"
            />
            Set as default delivery address
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setAddressModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={loading}>
              {editingAddressId ? 'Update Address' : 'Save Address'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
