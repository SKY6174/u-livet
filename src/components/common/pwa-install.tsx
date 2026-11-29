"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import styles from "./pwa-install.module.css";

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
  if (typeof nav.install === "function") return "native";
  if (/iPad|iPhone|iPod/.test(nav.userAgent) || (nav.platform === "MacIntel" && nav.maxTouchPoints > 1)) return "ios";
  return "browser";
}

export default function PwaInstall({ appName, color = "#0f766e" }: { appName: string; color?: string }) {
  const mode = useSyncExternalStore(subscribeDisplayMode, getInstallMode, () => "browser");
  const prompt = useRef<InstallPromptEvent | null>(null);
  const installing = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const addressInput = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const [canPrompt, setCanPrompt] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [address, setAddress] = useState("");
  const [copyStatus, setCopyStatus] = useState("");

  useEffect(() => {
    const beforeInstall = (event: Event) => {
      event.preventDefault();
      prompt.current = event as InstallPromptEvent;
      setCanPrompt(true);
    };
    const afterInstall = () => {
      dialog.current?.close();
      prompt.current = null;
      setCanPrompt(false);
      setInstalled(true);
    };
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

  // Older Safari needs a backdrop fallback. A text-selection drag must not dismiss the guide.
  useEffect(() => {
    const element = dialog.current;
    if (!element || "closedBy" in HTMLDialogElement.prototype) return;
    let pressedOutside = false;
    const outside = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    };
    const down = (event: PointerEvent) => { pressedOutside = outside(event); };
    const up = (event: PointerEvent) => { if (pressedOutside && outside(event)) element.close(); pressedOutside = false; };
    element.addEventListener("pointerdown", down);
    element.addEventListener("pointerup", up);
    return () => {
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointerup", up);
    };
  }, [installed, mode]);

  function showGuide() {
    setAddress(window.location.origin + window.location.pathname);
    setCopyStatus("");
    dialog.current?.showModal();
  }

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setCopyStatus("주소를 복사했습니다. Safari 주소창에 붙여넣어 주세요.");
    } catch {
      addressInput.current?.focus();
      addressInput.current?.select();
      setCopyStatus("아래 주소를 선택해 복사한 뒤 Safari에서 열어 주세요.");
    }
  }

  async function install() {
    if (installing.current) return;
    installing.current = true;
    setBusy(true);
    setStatus("");
    try {
      if (mode === "native") {
        await (navigator as InstallNavigator).install!();
        dialog.current?.close();
        setInstalled(true);
      } else if (prompt.current) {
        const event = prompt.current;
        prompt.current = null;
        setCanPrompt(false);
        await event.prompt();
        const choice = await event.userChoice;
        if (choice.outcome === "accepted") {
          dialog.current?.close();
          setInstalled(true);
        } else {
          setStatus("설치를 취소했습니다. 설치 방법에서 다시 확인할 수 있습니다.");
        }
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        console.error("PWA installation could not start", error);
      }
      setStatus("설치를 완료하지 못했습니다. 설치 방법을 확인하거나 다시 시도해 주세요.");
    } finally {
      installing.current = false;
      setBusy(false);
    }
  }

  if (installed || mode === "standalone") return null;
  const canInstall = mode === "native" || canPrompt || busy;
  const label = busy ? "설치 확인 중" : canInstall ? "앱 설치" : mode === "ios" ? "홈 화면에 추가 안내" : "앱 설치 안내";
  const iosGuide = (
    <section className={styles.guideSection} aria-label="아이폰·아이패드 설치 방법">
      <h2>아이폰 · 아이패드</h2>
      <ol>
        <li><strong>Safari에서 이 사이트를 열어 주세요.</strong><br />카카오톡 등 앱 안에서 열었다면 아래 주소를 복사해 Safari 주소창에 붙여넣어 주세요.</li>
        <li><strong>공유 버튼(네모 위로 화살표)을 누르고 ‘홈 화면에 추가’를 선택하세요.</strong><br />공유 메뉴가 보이지 않으면 더 보기(…)를 먼저 누르세요. 항목이 없으면 목록 아래 ‘동작 편집’에서 추가할 수 있습니다.</li>
        <li><strong>이름과 로고를 확인하고 ‘추가’를 누르세요.</strong><br />‘웹 앱으로 열기’가 보이면 켜 두세요. 다음부터 홈 화면의 {appName} 아이콘으로 바로 열 수 있습니다.</li>
      </ol>
      <a href="https://support.apple.com/ko-kr/guide/iphone/iphea86e5236/ios" target="_blank" rel="noreferrer">Apple 공식 안내 보기 (새 창)</a>
    </section>
  );
  const otherGuide = (
    <section className={styles.guideSection} aria-label="안드로이드·PC 설치 방법">
      <h2>안드로이드 · PC</h2>
      <p>Chrome 또는 Edge에서 주소창의 설치 아이콘이나 브라우저 메뉴의 ‘앱 설치’·‘홈 화면에 추가’를 선택해 주세요. Mac의 Safari에서는 ‘파일 → Dock에 추가’를 사용할 수 있습니다.</p>
      <p>메뉴 이름은 기기와 브라우저에 따라 다릅니다. 설치 메뉴가 없다면 최신 브라우저에서 다시 열어 주세요.</p>
      {(mode === "native" || canPrompt) && <button className={styles.primary} type="button" onClick={install} aria-disabled={busy}>지금 앱 설치</button>}
    </section>
  );

  return (
    <aside aria-label="앱 설치" className={styles.dock} style={{ "--pwa-color": color } as CSSProperties}>
      <button className={styles.launcher} type="button" onClick={canInstall ? install : showGuide}
        aria-disabled={busy} aria-haspopup={canInstall ? undefined : "dialog"} aria-label={appName + " " + label}>
        <Image src="/pwa/icon-192.png" alt="" width={36} height={36} unoptimized />
        <span><small>{appName}</small><strong>{label}</strong></span>
        <span aria-hidden="true" className={styles.plus}>＋</span>
      </button>
      {canInstall && <button className={styles.help} type="button" onClick={showGuide} aria-haspopup="dialog">설치 방법 보기</button>}
      {status && <p role="status" className={styles.status}>{status}</p>}
      <dialog ref={dialog} className={styles.dialog} aria-labelledby={titleId} {...{ closedby: "any" }}>
        <header className={styles.dialogHeader}>
          <Image src="/pwa/icon-192.png" alt="" width={44} height={44} unoptimized />
          <div><p>{appName}</p><h1 id={titleId}>앱 설치 안내</h1></div>
          <form method="dialog"><button className={styles.close} aria-label="설치 안내 닫기" autoFocus>닫기</button></form>
        </header>
        <p className={styles.intro}>홈 화면에 로고를 추가해 앱처럼 편하게 이용하세요.</p>
        {mode === "ios" ? <>{iosGuide}{otherGuide}</> : <>{otherGuide}{iosGuide}</>}
        <div className={styles.address}>
          <label htmlFor={titleId + "-address"}>Safari에서 열 주소</label>
          <input ref={addressInput} id={titleId + "-address"} value={address} readOnly onFocus={(event) => event.currentTarget.select()} />
          <button className={styles.close} type="button" onClick={copyAddress}>주소 복사</button>
          {copyStatus && <p role="status">{copyStatus}</p>}
        </div>
      </dialog>
    </aside>
  );
}
