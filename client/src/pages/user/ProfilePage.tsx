import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Camera, CheckCircle2, MapPin, Trash2, User as UserIcon } from 'lucide-react';
import { Badge, Button, Card, Input } from '@/components/common';
import { updateUserProfileThunk } from '@/features/auth/authSlice';
import { useAuth } from '@/hooks';
import { useToast } from '@/context';
import { useAppDispatch } from '@/store';
import type { User } from '@/types';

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
          <div className="mb-4 flex items-center gap-2">
            <MapPin className="h-5 w-5 text-orange-600" />
            <h2 className="font-display text-lg font-bold">Saved Addresses</h2>
          </div>
          {user.addresses.length === 0 ? (
            <p className="text-sm text-stone-500">
              No saved addresses yet. Addresses used at checkout are stored for faster ordering.
            </p>
          ) : (
            <div className="space-y-3">
              {user.addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="rounded-xl border border-stone-200 p-3 text-xs dark:border-stone-800"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-stone-900 dark:text-white">{addr.label}</span>
                    {addr.isDefault && <Badge variant="orange">Default</Badge>}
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
    </div>
  );
}
