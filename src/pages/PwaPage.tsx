import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CloudOff, Download, Lock, Smartphone } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { usePWAInstall } from '../hooks/usePWA';
import { useToast } from '../components/ToastContext';

export function PwaPage() {
  const { state, setPwaPreview } = useAppState();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { showToast } = useToast();
  const [previewTab, setPreviewTab] = useState<'install' | 'offline' | 'update'>('install');

  const handleTab = (tab: 'install' | 'offline' | 'update') => {
    setPreviewTab(tab);
    if (tab === 'install') setPwaPreview(false, false);
    if (tab === 'offline') setPwaPreview(true, false);
    if (tab === 'update') setPwaPreview(false, true);
  };

  return (
    <div className="min-h-screen bg-[#F6F8F6] flex flex-col">
      {/* Top header matching attached Screen 29 mockup */}
      <header className="sticky top-0 z-30 border-b border-[#E1E9E3] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/app" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#58665E] hover:text-[#192820] whitespace-nowrap">
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> Back to App
            </Link>
            <span className="h-5 w-px bg-[#E1E9E3] hidden sm:inline-block" />
            <h1 className="font-display text-sm sm:text-base font-bold text-[#192820] truncate">
              App Install, Offline & Updates
            </h1>
          </div>

          <div className="hidden sm:flex items-center gap-1.5">
            {([
              { id: 'install', label: 'Install Ready' },
              { id: 'offline', label: 'Offline State' },
              { id: 'update', label: 'Update Available' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTab(tab.id)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-medium border cursor-pointer transition-colors ${
                  previewTab === tab.id
                    ? 'bg-[#E7F4ED] border-[#CBE5D6] text-[#104B38]'
                    : 'bg-white border-[#E1E9E3] text-[#58665E] hover:bg-[#EEF3EF]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 space-y-5">
        {/* Mobile update / state preview banner matching Screen 29 mobile mockup */}
        {(previewTab === 'update' || state.pwaUpdatePreview) && (
          <div className="rounded-2xl border border-[#CBE5D6] bg-[#E7F4ED] p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Download className="h-5 w-5 text-[#176B4D] shrink-0 mt-0.5" />
              <div>
                <p className="font-display text-base font-bold text-[#104B38]">Update Available</p>
                <p className="text-sm text-[#104B38]/85">Reload to get the latest meal planner updates.</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => handleTab('install')}>Later</Button>
              <Button
                size="sm"
                onClick={() => {
                  setPwaPreview(false, false);
                  showToast('App shell refreshed to latest version.');
                }}
              >
                Update now
              </Button>
            </div>
          </div>
        )}

        {(previewTab === 'offline' || state.pwaOfflinePreview) && (
          <div className="rounded-2xl border border-[#EED9B4] bg-[#FDF5E7] p-5 flex items-start gap-3 text-[#7D4F09]">
            <CloudOff className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-display text-base font-bold">Offline State Preview Active</p>
              <p className="text-sm mt-0.5">
                Private health logs and admin data are never cached offline. Offline actions show as <strong>Pending / Not saved</strong> until you reconnect.
              </p>
            </div>
          </div>
        )}

        {/* Main Hero Card matching Screen 29 desktop mockup */}
        <Card className="p-6 sm:p-8">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-4">
              <Badge tone="primary">Progressive Web App</Badge>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#192820]">
                Install Health Diet Planner
              </h2>
              <p className="text-sm leading-relaxed text-[#58665E]">
                Add Health Diet Planner to your home screen for one-tap access to your meal plan, grocery checklist, and hydration tracker—with a clean full-screen experience.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {isInstalled ? (
                  <Badge tone="primary">Already Installed</Badge>
                ) : isInstallable ? (
                  <Button onClick={install}>
                    <Download className="h-4 w-4" /> Install App
                  </Button>
                ) : (
                  <Button
                    onClick={() =>
                      showToast(
                        isIOS
                          ? 'In Safari, tap Share then Add to Home Screen.'
                          : 'Use your browser menu to select Install Health Diet Planner.',
                        'info'
                      )
                    }
                  >
                    <Download className="h-4 w-4" /> Install App
                  </Button>
                )}
                <span className="text-xs text-[#58665E]">Available when supported by your browser</span>
              </div>
            </div>

            {/* App Icon Concept Box */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-[#EEF3EF] p-5 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#192820]">App Icon Concept</span>
                  <span className="text-[#58665E]">Leaf & Bowl Mark</span>
                </div>
                <div className="flex items-end justify-between gap-3">
                  <div className="flex flex-col items-center gap-1.5">
                    <BrandMark size={64} />
                    <span className="text-[11px] text-[#58665E]">512px</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <BrandMark size={48} />
                    <span className="text-[11px] text-[#58665E]">192px</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <div className="overflow-hidden rounded-full"><BrandMark size={44} /></div>
                    <span className="text-[11px] text-[#58665E]">Maskable</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <div className="overflow-hidden rounded-full"><BrandMark size={44} /></div>
                    <span className="text-[11px] text-[#58665E]">Apple 180</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Platform guidance cards */}
        <div className="grid gap-5 md:grid-cols-2">
          <Card className="p-6 space-y-3">
            <h3 className="font-display text-base font-bold text-[#192820] flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-[#176B4D]" /> iPhone & iPad (Safari)
            </h3>
            <ol className="space-y-1.5 text-sm text-[#58665E] list-decimal list-inside">
              <li>Tap the <strong className="text-[#192820]">Share</strong> icon in Safari’s toolbar.</li>
              <li>Scroll down and tap <strong className="text-[#192820]">Add to Home Screen</strong>.</li>
              <li>Tap <strong className="text-[#192820]">Add</strong> in the top-right corner.</li>
            </ol>
          </Card>

          <Card className="p-6 space-y-3">
            <h3 className="font-display text-base font-bold text-[#192820] flex items-center gap-2">
              <Download className="h-4 w-4 text-[#176B4D]" /> Android & Desktop Browsers
            </h3>
            <ol className="space-y-1.5 text-sm text-[#58665E] list-decimal list-inside">
              <li>Click <strong className="text-[#192820]">Install App</strong> above, or open the browser menu.</li>
              <li>Select <strong className="text-[#192820]">Install Health Diet Planner</strong> or <strong className="text-[#192820]">Add to Home screen</strong>.</li>
              <li>If your browser doesn’t support installation, bookmark the page for quick access.</li>
            </ol>
          </Card>
        </div>

        {/* Offline privacy policy banner matching Screen 29 */}
        <div className="rounded-2xl border border-[#D3E3EC] bg-[#EDF4F8] p-4 flex items-start gap-3 text-sm text-[#1E4F6B]">
          <Lock className="h-4 w-4 shrink-0 mt-0.5 text-[#2D7398]" />
          <p className="text-[13px] leading-relaxed">
            <strong>Offline privacy & sync policy:</strong> Authentication tokens, private health logs, admin pages, and live API responses are never cached on shared devices. Offline edits show as <em>Pending / Not saved</em> until synced online.
          </p>
        </div>
      </main>
    </div>
  );
}
