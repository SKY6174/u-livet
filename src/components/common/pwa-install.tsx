"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};
type InstallNavigator = Navigator & { install?: () => Promise<unknown>; standalone?: boolean };

function subscribeDisplayMode(listener: () => void) {
  const query = window.matchMedia("(display-mode: standalone)");
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}
function getInstallMode() {
  const nav = navigator as InstallNavigator;
  if (window.matchMedia("(display-mode: standalone)").matches || nav.standalone) return "standalone";
  return typeof nav.install === "function" ? "native" : "browser";
}

export default function PwaInstall({ appName, color = "#0f766e" }: { appName: string; color?: string }) {
  const mode = useSyncExternalStore(subscribeDisplayMode, getInstallMode, () => "browser");
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const beforeInstall = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPromptEvent);
    };
    const afterInstall = () => { setInstalled(true); setPrompt(null); };
    window.addEventListener("beforeinstallprompt", beforeInstall);
    window.addEventListener("appinstalled", afterInstall);
    if (window.isSecureContext && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch((error: unknown) => console.error("PWA service worker registration failed", error));
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", beforeInstall);
      window.removeEventListener("appinstalled", afterInstall);
    };
  }, []);

  async function install() {
    if (busy) return;
    setBusy(true);
    setStatus("");
    try {
      if (mode === "native") {
        await (navigator as InstallNavigator).install!();
        setStatus("앱을 설치하거나 열었습니다.");
        setInstalled(true);
      } else if (prompt) {
        const event = prompt;
        setPrompt(null);
        await event.prompt();
        const choice = await event.userChoice;
        if (choice.outcome === "accepted") setInstalled(true);
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        console.error("PWA installation could not start", error);
      }
      setStatus("설치를 완료하지 못했습니다. 브라우저의 설치 메뉴도 사용할 수 있습니다.");
    } finally {
      setBusy(false);
    }
  }

  if (installed || mode === "standalone" || (mode !== "native" && !prompt)) return null;
  return (
    <aside aria-label="앱 설치" style={{ position: "fixed", right: "1rem", bottom: "calc(1rem + env(safe-area-inset-bottom, 0px))", zIndex: 40, maxWidth: "min(22rem, calc(100vw - 2rem))" }}>
      <button type="button" onClick={install} aria-disabled={busy} aria-label={appName + " 앱 설치"}
        style={{ minHeight: 44, border: "1px solid white", borderRadius: 12, padding: "0.6rem 1rem", background: color, color: "#fff", fontSize: "1rem", fontWeight: 700, boxShadow: "0 4px 18px #0003", cursor: busy ? "wait" : "pointer" }}>
        {busy ? "설치 확인 중" : "앱 설치"}
      </button>
      {status && <p role="status" style={{ background: "#fff", color: "#172033", border: "1px solid #cbd5e1", padding: 12, borderRadius: 8, fontSize: "0.875rem" }}>{status}</p>}
    </aside>
  );
}
