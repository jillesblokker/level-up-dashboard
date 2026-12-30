'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useUser } from '@clerk/nextjs';
import Cropper, { type Area } from 'react-easy-crop';
import { Camera, Loader2, Save, Upload, User } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { eventBus } from '@/app/lib/event-bus';

const BG_SWATCHES = ['#1f2937', '#78350f', '#064e3b', '#1e3a8a', '#581c87', '#7f1d1d'];
const TEXT_SWATCHES = ['#ffffff', '#fde68a', '#a7f3d0', '#bfdbfe'];

async function getCroppedImg(imageFile: File, cropPixels: Area): Promise<Blob> {
  const imageUrl = URL.createObjectURL(imageFile);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = imageUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = cropPixels.width;
    canvas.height = cropPixels.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    ctx.drawImage(
      img,
      cropPixels.x,
      cropPixels.y,
      cropPixels.width,
      cropPixels.height,
      0,
      0,
      cropPixels.width,
      cropPixels.height
    );

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Crop failed'))), imageFile.type || 'image/jpeg', 0.92);
    });
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

export function AvatarCustomizerCard() {
  const { user } = useUser();
  const { toast } = useToast();

  const [avatarType, setAvatarType] = useState<'initial' | 'default' | 'uploaded'>('initial');
  const [avatarBgColor, setAvatarBgColor] = useState('#1f2937');
  const [avatarTextColor, setAvatarTextColor] = useState('#ffffff');
  const [isSaving, setIsSaving] = useState(false);

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showCropper, setShowCropper] = useState(false);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!user) return;
    setAvatarBgColor((user.unsafeMetadata?.['avatar_bg_color'] as string) || '#1f2937');
    setAvatarTextColor((user.unsafeMetadata?.['avatar_text_color'] as string) || '#ffffff');
    setAvatarType(
      (user.unsafeMetadata?.['avatar_type'] as 'initial' | 'default' | 'uploaded') ||
        (user.imageUrl ? 'uploaded' : 'initial')
    );
  }, [user]);

  useEffect(() => {
    if (!selectedImage) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedImage);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedImage]);

  const displayName =
    (user?.unsafeMetadata?.['user_name'] as string) ||
    user?.username ||
    user?.emailAddresses?.[0]?.emailAddress ||
    'Hero';

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'Image too large', description: 'Please choose an image under 5 MB.', variant: 'destructive' });
      return;
    }
    if (!file.type.startsWith('image/')) {
      toast({ title: 'Invalid file', description: 'Please select an image file.', variant: 'destructive' });
      return;
    }
    setSelectedImage(file);
    setShowCropper(true);
  };

  const handleCropSave = async () => {
    if (!selectedImage || !croppedAreaPixels || !user) return;
    setIsUploading(true);
    try {
      const croppedBlob = await getCroppedImg(selectedImage, croppedAreaPixels);
      const croppedFile = new File([croppedBlob], selectedImage.name, { type: croppedBlob.type });
      await user.setProfileImage({ file: croppedFile });
      await user.update({
        unsafeMetadata: {
          ...user.unsafeMetadata,
          avatar_type: 'uploaded',
        },
      });
      await user.reload();
      setAvatarType('uploaded');
      eventBus.emit('profile-updated');
      toast({ title: 'Avatar updated' });
      setShowCropper(false);
      setSelectedImage(null);
    } catch {
      toast({ title: 'Upload failed', description: 'Could not update avatar image.', variant: 'destructive' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveAvatarStyle = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      await user.update({
        unsafeMetadata: {
          ...user.unsafeMetadata,
          avatar_bg_color: avatarBgColor,
          avatar_text_color: avatarTextColor,
          avatar_type: avatarType,
        },
      });
      await user.reload();
      eventBus.emit('profile-updated');
      toast({ title: 'Avatar saved' });
    } catch {
      toast({ title: 'Save failed', description: 'Could not save avatar style.', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Card className="bg-zinc-950/90 border-amber-800/30 text-white">
        <CardHeader>
          <CardTitle className="font-serif text-white flex items-center gap-2.5 text-lg">
            <Camera className="w-5 h-5 text-amber-400 shrink-0" />
            Avatar
          </CardTitle>
          <CardDescription className="text-zinc-400">
            Choose an initial emblem, default crest, or custom portrait.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-wrap gap-5 items-center">
            {/* Initial */}
            <button
              type="button"
              onClick={() => setAvatarType('initial')}
              className="flex flex-col items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-xl p-1"
            >
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center border-2 transition-all ${
                  avatarType === 'initial' ? 'border-amber-400 ring-2 ring-amber-400/30' : 'border-zinc-700'
                }`}
                style={{ backgroundColor: avatarBgColor }}
              >
                <span style={{ color: avatarTextColor }} className="text-xl font-bold">
                  {displayName.charAt(0).toUpperCase()}
                </span>
              </div>
              <span className={`text-xs font-medium ${avatarType === 'initial' ? 'text-amber-300' : 'text-zinc-400'}`}>
                Initial
              </span>
            </button>

            {/* Default */}
            <button
              type="button"
              onClick={() => setAvatarType('default')}
              className="flex flex-col items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-xl p-1"
            >
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center border-2 bg-zinc-800 transition-all ${
                  avatarType === 'default' ? 'border-amber-400 ring-2 ring-amber-400/30' : 'border-zinc-700'
                }`}
              >
                <User className="w-7 h-7 text-zinc-300" />
              </div>
              <span className={`text-xs font-medium ${avatarType === 'default' ? 'text-amber-300' : 'text-zinc-400'}`}>
                Default
              </span>
            </button>

            {/* Custom Portrait */}
            <button
              type="button"
              onClick={() => setAvatarType('uploaded')}
              className="flex flex-col items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-xl p-1"
            >
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center border-2 bg-zinc-900 overflow-hidden transition-all ${
                  avatarType === 'uploaded' ? 'border-amber-400 ring-2 ring-amber-400/30' : 'border-zinc-700'
                }`}
              >
                {user?.imageUrl ? (
                  <Image src={user.imageUrl} alt="Custom avatar" width={64} height={64} className="w-full h-full object-cover" unoptimized />
                ) : (
                  <Upload className="w-5 h-5 text-zinc-400" />
                )}
              </div>
              <span className={`text-xs font-medium ${avatarType === 'uploaded' ? 'text-amber-300' : 'text-zinc-400'}`}>
                Custom
              </span>
            </button>
          </div>

          {avatarType === 'initial' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-800">
              <div className="space-y-2">
                <Label className="text-xs text-zinc-300">Background color</Label>
                <div className="flex items-center gap-2 flex-wrap">
                  {BG_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setAvatarBgColor(hex)}
                      aria-label={`Set background ${hex}`}
                      className={`w-7 h-7 rounded-full border-2 ${avatarBgColor === hex ? 'border-amber-400 scale-110' : 'border-zinc-700'}`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-zinc-300">Letter color</Label>
                <div className="flex items-center gap-2 flex-wrap">
                  {TEXT_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setAvatarTextColor(hex)}
                      aria-label={`Set text color ${hex}`}
                      className={`w-7 h-7 rounded-full border-2 ${avatarTextColor === hex ? 'border-amber-400 scale-110' : 'border-zinc-700'}`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {avatarType === 'uploaded' && (
            <div className="pt-2 border-t border-zinc-800 space-y-2">
              <Label htmlFor="avatar-upload-input" className="text-xs text-zinc-300">
                Upload portrait (max 5 MB)
              </Label>
              <Input
                id="avatar-upload-input"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={isUploading}
                className="bg-zinc-900 border-amber-800/30 text-zinc-200"
              />
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button onClick={handleSaveAvatarStyle} disabled={isSaving}>
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save
          </Button>
        </CardFooter>
      </Card>

      <Dialog open={showCropper} onOpenChange={setShowCropper}>
        <DialogContent className="bg-zinc-950 border-amber-500/30 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-amber-100">Crop portrait</DialogTitle>
          </DialogHeader>
          <div className="relative h-64 w-full bg-black rounded-lg overflow-hidden">
            {previewUrl && (
              <Cropper
                image={previewUrl}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_, pixels) => setCroppedAreaPixels(pixels)}
              />
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCropper(false)} disabled={isUploading}>
              Cancel
            </Button>
            <Button onClick={handleCropSave} disabled={isUploading}>
              {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
