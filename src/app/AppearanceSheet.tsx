import { Sheet } from "@/ui/components/Sheet";
import { Segmented } from "@/ui/components/Segmented";
import { settingsStore } from "@/state/stores";
import { useStore } from "@/state/createStore";

type Settings = ReturnType<typeof settingsStore.get>;

const TONES: { value: Settings["tone"]; label: string; light: string; dark: string }[] = [
  { value: "default", label: "Default", light: "#f2f4f7", dark: "#0b1220" },
  { value: "neutral", label: "Neutral", light: "#f5f3ee", dark: "#101114" },
  { value: "deep", label: "Deep", light: "#eaeef4", dark: "#08090b" },
];
const ACCENTS: { value: Settings["accent"]; label: string; color: string }[] = [
  { value: "cobalt", label: "Cobalt", color: "#2563eb" },
  { value: "teal", label: "Green", color: "#0f766e" },
  { value: "vermilion", label: "Vermilion", color: "#c93a14" },
  { value: "graphite", label: "Graphite", color: "#0b1220" },
];

/** Theme, background tone and button colour. Changes apply immediately and are kept in this browser. */
export function AppearanceSheet({ onDismiss }: { onDismiss: () => void }) {
  const s = useStore(settingsStore);
  const set = (patch: Partial<Settings>) => settingsStore.set((p) => ({ ...p, ...patch }));
  return (
    <Sheet title="Appearance" small onDismiss={onDismiss}>
      <div className="stack" style={{ gap: 20 }}>
        <div className="stack" style={{ gap: 8 }}>
          <span className="lbl">Theme</span>
          <Segmented<Settings["theme"]> label="Theme" value={s.theme} onChange={(theme) => set({ theme })}
            options={[{ value: "system", label: "System" }, { value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />
        </div>
        <div className="stack" style={{ gap: 8 }}>
          <span className="lbl">Background</span>
          <div className="swatches" role="group" aria-label="Background">
            {TONES.map((t) => (
              <button key={t.value} type="button" className="sw split" aria-pressed={s.tone === t.value} aria-label={t.label} title={t.label}
                style={{ "--l": t.light, "--d": t.dark } as React.CSSProperties} onClick={() => set({ tone: t.value })}><i /><span>{t.label}</span></button>
            ))}
          </div>
          <span className="sub" style={{ margin: 0 }}>Each swatch shows the light half and the dark half.</span>
        </div>
        <div className="stack" style={{ gap: 8 }}>
          <span className="lbl">Button colour</span>
          <div className="swatches" role="group" aria-label="Button colour">
            {ACCENTS.map((a) => (
              <button key={a.value} type="button" className="sw" aria-pressed={s.accent === a.value} aria-label={a.label} title={a.label}
                style={{ "--c": a.color } as React.CSSProperties} onClick={() => set({ accent: a.value })}><i /><span>{a.label}</span></button>
            ))}
          </div>
        </div>
      </div>
    </Sheet>
  );
}
