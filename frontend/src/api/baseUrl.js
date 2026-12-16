/**
 * Dynamic Backend URL resolver for AI Viva Coach.
 * Supports web browsers, physical mobile devices (Wi-Fi LAN & ADB reverse), and emulators.
 */

export const DEFAULT_LAN_BACKEND_URL = "https://ai-viva-coach-backend.onrender.com";
export const BACKEND_STORAGE_KEY = "viva_custom_backend_url";

/**
 * Checks whether the app is executing inside a native Capacitor / Android WebView container.
 */
export function isCapacitorApp() {
  if (typeof window === "undefined") return false;
  return Boolean(
    window.Capacitor ||
    (window.location && (
      window.location.protocol === "capacitor:" ||
      window.location.protocol === "ionic:" ||
      (window.location.hostname === "localhost" && !window.location.port)
    ))
  );
}

/**
 * Resolves the primary base URL to reach the FastAPI backend.
 */
export function getBackendBaseUrl() {
  // 1. Explicit user override saved in localStorage
  if (typeof localStorage !== "undefined") {
    const custom = localStorage.getItem(BACKEND_STORAGE_KEY);
    if (custom && custom.trim()) {
      let resolved = custom.trim().replace(/\/+$/, "");
      if (isCapacitorApp() && (resolved === "http://localhost:8000" || resolved === "https://localhost:8000")) {
        resolved = "http://127.0.0.1:8000";
      }
      return resolved;
    }
  }

  // 2. Build-time environment variable
  if (typeof import.meta !== "undefined" && import.meta.env?.VITE_BACKEND_URL) {
    let url = import.meta.env.VITE_BACKEND_URL.trim().replace(/\/+$/, "");
    if (url && !url.startsWith("http://") && !url.startsWith("https://")) {
      url = `https://${url}`;
    }
    return url;
  }

  // 3. Native mobile app detection (Capacitor / Android WebView)
  if (isCapacitorApp()) {
    return DEFAULT_LAN_BACKEND_URL;
  }

  // 4. Standard browser / Desktop app environment
  if (typeof window !== "undefined" && window.location) {
    const { protocol, hostname, port, origin } = window.location;

    const isLocalhost =
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "0.0.0.0" ||
      hostname.endsWith(".local");

    // Local frontend dev servers (Vite 5173, CRA 3000) point to local backend port 8000
    if (port === "5173" || port === "3000") {
      return `${protocol}//${hostname}:8000`;
    }

    // Localhost on any other port (except already on 8000) defaults to local 8000
    if (isLocalhost && port && port !== "8000") {
      return `${protocol}//${hostname}:8000`;
    }

    // Public cloud domains (e.g. https://viva-coach.onrender.com) use same-origin
    // Cloud hosting platforms do not listen on port 8000
    if (!isLocalhost && origin && origin !== "null") {
      return origin;
    }

    // Localhost or LAN IP fallback
    if (hostname) {
      return `${protocol}//${hostname}:8000`;
    }
  }

  return DEFAULT_LAN_BACKEND_URL;
}

/**
 * Saves a user-configured server URL (e.g. if the PC's Wi-Fi IP changes).
 */
export function setCustomBackendUrl(url) {
  if (typeof localStorage !== "undefined") {
    if (!url || !url.trim()) {
      localStorage.removeItem(BACKEND_STORAGE_KEY);
    } else {
      let clean = url.trim().replace(/\/+$/, "");
      if (!clean.startsWith("http://") && !clean.startsWith("https://")) {
        clean = `http://${clean}`;
      }
      localStorage.setItem(BACKEND_STORAGE_KEY, clean);
    }
  }
}

/**
 * Removes user override and returns to automatic resolution.
 */
export function resetCustomBackendUrl() {
  if (typeof localStorage !== "undefined") {
    localStorage.removeItem(BACKEND_STORAGE_KEY);
  }
}

/**
 * Quick ping test to verify connectivity to a given backend base URL.
 */
export async function testBackendUrl(url) {
  const target = (url || getBackendBaseUrl()).replace(/\/+$/, "");
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`${target}/api/health`, {
      method: "GET",
      signal: controller.signal,
      headers: { Accept: "application/json" }
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      return { ok: true, data };
    }
    return { ok: false, error: `HTTP ${res.status}: ${res.statusText}` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to connect to server"
    };
  }
}
