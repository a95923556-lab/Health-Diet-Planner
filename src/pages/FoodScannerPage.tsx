import React, { useState } from 'react';
import { Camera, CheckCircle2, Loader2, Upload } from 'lucide-react';
import { AppShell } from '../components/LayoutShells';
import { Alert, Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../components/ToastContext';
import { getTodayIso } from '../data/seedData';
import { getAuthenticatedHeaders } from '../lib/api/authHeaders';

interface ScannedItem {
  name: string;
  portion_g: number;
  calories_kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number;
  confidence: string;
  allergen_warnings?: string[];
}

export function FoodScannerPage() {
  const { allUserAllergens, addDiaryEntry } = useAppState();
  const { showToast } = useToast();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [items, setItems] = useState<ScannedItem[]>([]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setItems([]);
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Choose a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError('The original photo is too large. Choose an image under 12 MB.');
      return;
    }

    try {
      const bitmap = await createImageBitmap(file);
      const maxDimension = 1600;
      const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Image processing is unavailable.');
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();

      const compressed = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, 'image/jpeg', 0.82);
      });
      if (!compressed || compressed.size >= file.size) {
        setError('The processed image was not smaller than the original, so it was not uploaded. Choose a different or smaller photo.');
        setPreviewUrl(null);
        return;
      }
      if (compressed.size > 3.2 * 1024 * 1024) {
        setError('The compressed image is still too large. Choose a smaller photo.');
        setPreviewUrl(null);
        return;
      }

      setMimeType('image/jpeg');
      const reader = new FileReader();
      reader.onload = () => setPreviewUrl(String(reader.result));
      reader.onerror = () => setError('Could not read the processed image.');
      reader.readAsDataURL(compressed);
    } catch {
      setError('Could not safely process this image. Please choose another photo.');
      setPreviewUrl(null);
    }
  };

  const handleAnalyze = async () => {
    if (!previewUrl) return;
    setLoading(true);
    setError('');
    try {
      const resp = await fetch('/api/ai/food-identify', {
        method: 'POST',
        headers: await getAuthenticatedHeaders(),
        body: JSON.stringify({
          imageBase64: previewUrl,
          mimeType,
          allergens: allUserAllergens,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data?.error || 'Could not analyze image.');
        return;
      }
      setItems(data.result?.items ?? []);
    } catch {
      setError('Network error analyzing photo.');
    } finally {
      setLoading(false);
    }
  };

  const updatePortion = (idx: number, grams: number) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== idx || item.portion_g <= 0) return item;
        const ratio = Math.max(10, grams) / item.portion_g;
        return {
          ...item,
          portion_g: Math.max(10, grams),
          calories_kcal: Math.round(item.calories_kcal * ratio),
          protein_g: Math.round(item.protein_g * ratio * 10) / 10,
          carbs_g: Math.round(item.carbs_g * ratio * 10) / 10,
          fat_g: Math.round(item.fat_g * ratio * 10) / 10,
          fiber_g: Math.round((item.fiber_g ?? 0) * ratio * 10) / 10,
        };
      })
    );
  };

  const logAll = () => {
    items.forEach((item) => {
      addDiaryEntry({
        date_iso: getTodayIso(),
        slot: 'lunch',
        name: item.name,
        servings: 1,
        grams: item.portion_g,
        calories_kcal: item.calories_kcal,
        protein_g: item.protein_g,
        carbs_g: item.carbs_g,
        fat_g: item.fat_g,
        fiber_g: item.fiber_g ?? 0,
        source_badge: 'AI Estimate',
      });
    });
    showToast(`Logged ${items.length} scanned items to your diary.`);
    setItems([]);
  };

  return (
    <AppShell
      title="AI Food Scanner"
      subtitle="Upload a meal photo to draft editable portion estimates"
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5 p-6 space-y-4 h-fit">
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D3DED6] bg-[#F6F8F6] p-6 text-center">
            {previewUrl ? (
              <img src={previewUrl} alt="Meal upload preview" className="max-h-56 rounded-xl object-contain" />
            ) : (
              <>
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E7F4ED] text-[#176B4D]">
                  <Camera className="h-6 w-6" />
                </div>
                <p className="font-display text-sm font-bold text-[#192820]">Upload meal photo</p>
                <p className="mt-1 text-xs text-[#58665E]">JPEG, PNG, or WebP. Photos are analyzed statelessly and not retained.</p>
              </>
            )}
            <label className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#E1E9E3] bg-white px-4 py-2 text-xs font-medium text-[#192820] hover:bg-[#EEF3EF] cursor-pointer">
              <Upload className="h-3.5 w-3.5" /> Choose Image
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} className="sr-only" />
            </label>
          </div>
          <Button onClick={handleAnalyze} disabled={!previewUrl || loading} className="w-full" size="lg">
            {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing Photo...</> : 'Analyze Photo (Estimate)'}
          </Button>
          <p className="text-[11px] text-[#58665E]">
            Visual estimates cannot detect hidden oils, sodium, or trace allergens. Always review and adjust quantities before saving.
          </p>
        </Card>

        <div className="lg:col-span-7 space-y-4">
          {error && <Alert tone="error" title="Scan Unavailable">{error}</Alert>}
          {items.length === 0 && !loading && !error && (
            <Card className="p-8 text-center">
              <p className="font-display text-base font-bold text-[#192820]">Detected candidates appear here</p>
              <p className="mt-1 text-sm text-[#58665E]">
                Upload a photo and click Analyze, or log directly from the verified Food Database.
              </p>
            </Card>
          )}
          {items.length > 0 && (
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <Badge tone="warning">Editable Estimates — Review Required</Badge>
                  <h2 className="font-display text-lg font-bold text-[#192820] mt-1">Detected Foods</h2>
                </div>
                <Button onClick={logAll}>
                  <CheckCircle2 className="h-4 w-4" /> Confirm & Log All
                </Button>
              </div>
              <div className="space-y-3">
                {items.map((item, idx) => (
                  <div key={`${item.name}-${idx}`} className="rounded-xl border border-[#E1E9E3] p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-[#192820]">{item.name}</span>
                      <Badge tone="neutral">{item.confidence} confidence</Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#58665E]">
                      <label className="inline-flex items-center gap-1.5">
                        Portion (g):
                        <input
                          type="number"
                          value={item.portion_g}
                          onChange={(e) => updatePortion(idx, Number(e.target.value))}
                          className="w-20 rounded-lg border border-[#E1E9E3] px-2 py-1 text-xs tabular-nums"
                        />
                      </label>
                      <span className="tabular-nums">~{item.calories_kcal} kcal · {item.protein_g}g P · {item.carbs_g}g C · {item.fat_g}g F</span>
                    </div>
                    {item.allergen_warnings && item.allergen_warnings.length > 0 && (
                      <Alert tone="warning">Possible allergen caution: {item.allergen_warnings.join(', ')}</Alert>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
}
