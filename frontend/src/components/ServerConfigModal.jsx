import React, { useState, useEffect } from 'react';
import { Server, Wifi, RefreshCw, CheckCircle2, XCircle, AlertCircle, X } from 'lucide-react';
import { getBackendBaseUrl, setCustomBackendUrl, resetCustomBackendUrl, testBackendUrl, DEFAULT_LAN_BACKEND_URL } from '../api/baseUrl';

export default function ServerConfigModal({ isOpen, onClose }) {
  const [url, setUrl] = useState('');
  const [testing, setTesting] = useState(false);
  const [status, setStatus] = useState(null); // { ok: boolean, message: string }
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const current = getBackendBaseUrl();
      setUrl(current);
      setStatus(null);
      setSavedSuccess(false);
      // Auto test current connection
      checkConnection(current);
    }
  }, [isOpen]);

  const checkConnection = async (targetUrl) => {
    setTesting(true);
    setStatus(null);
    const res = await testBackendUrl(targetUrl || url);
    setTesting(false);
    if (res.ok) {
      setStatus({ ok: true, message: `Connected to FastAPI Backend (Status: healthy)` });
    } else {
      setStatus({ ok: false, message: res.error || 'Unable to connect to backend server' });
    }
  };

  const handleSave = () => {
    if (!url.trim()) return;
    setCustomBackendUrl(url.trim());
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      if (onClose) onClose();
    }, 900);
  };

  const handleReset = () => {
    resetCustomBackendUrl();
    setUrl(DEFAULT_LAN_BACKEND_URL);
    checkConnection(DEFAULT_LAN_BACKEND_URL);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-400">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Backend Server Settings</h3>
            <p className="text-xs text-slate-400">Configure phone & PC connection</p>
          </div>
        </div>

        <p className="text-xs text-slate-300 mb-4 leading-relaxed">
          Ensure your phone and computer are on the same Wi-Fi network, or connected via USB with <code className="text-sky-300 font-mono">adb reverse</code>.
        </p>

        {/* Status display */}
        {status && (
          <div
            className={`p-3 rounded-xl mb-4 border flex items-start gap-2.5 text-xs ${
              status.ok
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}
          >
            {status.ok ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <span className="font-semibold">{status.ok ? 'Connection Verified: ' : 'Connection Failed: '}</span>
              {status.message}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="space-y-2 mb-4">
          <label className="text-xs font-medium text-slate-300">Server Base URL</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="http://172.1.18.13:8000"
              className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              onClick={() => checkConnection(url)}
              disabled={testing}
              type="button"
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors"
              title="Test Connection"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${testing ? 'animate-spin text-sky-400' : ''}`} />
              <span>{testing ? 'Testing...' : 'Test'}</span>
            </button>
          </div>
        </div>

        {/* Presets */}
        <div className="mb-5">
          <span className="text-[11px] font-medium text-slate-400 block mb-1.5">Quick Presets:</span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setUrl(DEFAULT_LAN_BACKEND_URL);
                checkConnection(DEFAULT_LAN_BACKEND_URL);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-[11px] text-slate-300 text-left truncate flex items-center gap-1.5"
            >
              <Wifi className="w-3 h-3 text-sky-400 shrink-0" />
              <span className="truncate">Wi-Fi (172.1.18.13)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setUrl('http://127.0.0.1:8000');
                checkConnection('http://127.0.0.1:8000');
              }}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-[11px] text-slate-300 text-left truncate flex items-center gap-1.5"
            >
              <Server className="w-3 h-3 text-indigo-400 shrink-0" />
              <span className="truncate">USB (127.0.0.1:8000)</span>
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={handleReset}
            className="text-xs text-slate-400 hover:text-white transition-colors"
          >
            Reset Default
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold shadow-md shadow-sky-500/20 transition-all flex items-center gap-1.5"
            >
              {savedSuccess ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                  <span>Saved!</span>
                </>
              ) : (
                <span>Save & Apply</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
