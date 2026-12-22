import { useEffect, useState } from "react";
import { AppearanceSheet } from "./AppearanceSheet";
import { applyAppearance } from "@/ui/brand/appearance";
import { settingsStore } from "@/state/stores";
import { useStore } from "@/state/createStore";
import { TraceIntro, shouldPlayIntro } from "@/ui/brand/TraceIntro";
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { Nav } from "./Nav";
import { SettingsSheet } from "./SettingsSheet";
import { ErrorBoundary } from "@/ui/components/ErrorBoundary";
import { ToastHost } from "@/ui/components/Toast";
import { OpeningsPage } from "@/ui/pages/OpeningsPage";
import { JobSheet } from "@/ui/pages/JobSheet";
import { CompaniesPage } from "@/ui/pages/CompaniesPage";
import { TailorPage } from "@/ui/pages/TailorPage";
import { ProfilePage } from "@/ui/pages/ProfilePage";

export function App() {
  const [settings, setSettings] = useState(false);
  const [looks, setLooks] = useState(false);
  const prefs = useStore(settingsStore);
  useEffect(() => { applyAppearance(prefs); }, [prefs.theme, prefs.tone, prefs.accent]); // eslint-disable-line react-hooks/exhaustive-deps
  // Once per tab session. Pages mount only when the logo has been drawn: loading data during the drawing
  // blocks the main thread and the line jumps straight to finished.
  const [intro, setIntro] = useState(shouldPlayIntro);
  const [ready, setReady] = useState(!intro);
  return (
    <HashRouter>
      <Nav onSettings={() => setSettings(true)} onAppearance={() => setLooks(true)} />
      <main id="view">
        {ready && <ErrorBoundary>
          <Routes>
            <Route path="/openings" element={<OpeningsPage />}><Route path=":jobId" element={<JobSheet />} /></Route>
            <Route path="/companies" element={<CompaniesPage />} />
            <Route path="/tailor" element={<TailorPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<Navigate to="/openings" replace />} />
          </Routes>
        </ErrorBoundary>}
      </main>
      {settings && <SettingsSheet onDismiss={() => setSettings(false)} />}
      {looks && <AppearanceSheet onDismiss={() => setLooks(false)} />}
      <ToastHost />
      {intro && <TraceIntro onPushIn={() => setReady(true)} onComplete={() => { setReady(true); setIntro(false); }} />}
    </HashRouter>
  );
}
