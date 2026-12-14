/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

const DISMISS_STORAGE_KEY = 'pwa_install_banner_dismissed_v1';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DISMISS_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  if (isInstalled) {
    return null;
  }

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, '1');
    } catch {
      // ignore
    }
  };

  if (dismissed && !showGuideModal) {
    return null;
  }

  // Chromium / Android / Desktop native one-tap install
  if (isInstallable) {
    return (
      <div className="surface-raised border border-[#5b9bd5]/35 text-[#eef2f6] px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-7 h-7 rounded-lg bg-[#5b9bd5]/15 border border-[#5b9bd5]/30 text-[#7cb4e8] flex items-center justify-center shrink-0">
            <Smartphone className="w-4 h-4" />
          </span>
          <span className="text-xs sm:text-sm font-semibold truncate">
            安裝成獨立 App，每次開啟不再產生新分頁
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={install}
            className="btn-copper px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            立即安裝
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            className="btn-tactile-secondary p-1.5 rounded-lg cursor-pointer"
            aria-label="暫不顯示安裝提示"
            title="暫不顯示"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // iOS Safari or Android/Desktop manual install guide when native prompt isn't active
  if (isIOS || isAndroid) {
    return (
      <>
        <div className="surface-raised border border-white/[0.08] text-[#eef2f6] px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => setShowGuideModal(true)}
            className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-left flex-1 min-w-0 cursor-pointer hover:text-white transition-colors"
          >
            <span className="w-7 h-7 rounded-lg bg-[#5b9bd5]/15 border border-[#5b9bd5]/30 text-[#7cb4e8] flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4" />
            </span>
            <span className="truncate">
              避免重複開新分頁：
              <span className="text-[#7cb4e8] underline decoration-[#5b9bd5]/50 underline-offset-2 font-bold ml-1">
                {isIOS ? '加入主畫面以獨立 App 開啟' : '查看 Chrome 安裝為獨立 App 步驟'}
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            className="btn-tactile-secondary p-1.5 rounded-lg cursor-pointer shrink-0"
            aria-label="關閉安裝提示"
            title="暫不顯示"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {showGuideModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
            <div className="surface-raised rounded-3xl p-6 max-w-sm w-full space-y-4">
              <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.08]">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-[#7cb4e8]" />
                  <h3 className="font-black text-[#eef2f6] text-base">
                    {isIOS ? '加入 iPhone / iPad 主畫面' : '在 Android Chrome 安裝為獨立 App'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuideModal(false)}
                  className="p-1 text-[#8b95a5] hover:text-[#eef2f6] rounded-lg cursor-pointer"
                  aria-label="關閉視窗"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {isIOS ? (
                <ol className="text-xs text-[#cfd7e3] space-y-2 list-decimal list-inside leading-relaxed">
                  <li>點按下方 Safari 工具列的 <strong className="text-[#eef2f6]">「分享」</strong> 圖示。</li>
                  <li>向下滑動並點選 <strong className="text-[#eef2f6]">「加入主畫面」</strong>。</li>
                  <li>以後從主畫面圖示打開，即會以獨立 App 視窗執行，不會再產生重複分頁。</li>
                </ol>
              ) : (
                <ol className="text-xs text-[#cfd7e3] space-y-2 list-decimal list-inside leading-relaxed">
                  <li>點按 Chrome 右上角 <strong className="text-[#eef2f6]">「⋮」選單</strong>。</li>
                  <li>選擇 <strong className="text-[#eef2f6]">「加到主畫面」</strong> → 點選 <strong className="text-[#eef2f6]">「安裝」</strong>（若看到「安裝應用程式」直接點選即可）。</li>
                  <li>建議先刪除舊的網頁書籤捷徑；日後從新圖示打開就會直接喚起同一個獨立視窗，不會再在 Chrome 開新分頁。</li>
                </ol>
              )}

              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="btn-tactile-secondary w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer"
              >
                知道了
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
