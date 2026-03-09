import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import React from "react";
import type {
  BikeCustomization,
  ExhaustStyle,
  FairingShape,
  WheelStyle,
} from "../hooks/useBikeCustomization";

interface CustomizationPanelProps {
  customization: BikeCustomization;
  onChange: (updates: Partial<BikeCustomization>) => void;
  focusedSlider: string | null;
  onSliderFocus: (name: string | null) => void;
}

const WHEEL_STYLES: { value: WheelStyle; label: string }[] = [
  { value: "spoke", label: "SPOKE" },
  { value: "solid", label: "SOLID" },
  { value: "mesh", label: "MESH" },
  { value: "carbon", label: "CARBON" },
];

const FAIRING_SHAPES: { value: FairingShape; label: string }[] = [
  { value: "aggressive", label: "AGGRESSIVE" },
  { value: "standard", label: "STANDARD" },
  { value: "touring", label: "TOURING" },
  { value: "naked", label: "NAKED" },
];

const EXHAUST_STYLES: { value: ExhaustStyle; label: string }[] = [
  { value: "single", label: "SINGLE" },
  { value: "dual", label: "DUAL" },
  { value: "underbelly", label: "UNDERBELLY" },
  { value: "high-mount", label: "HIGH-MOUNT" },
];

interface ColorSwatchProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
}

function ColorSwatch({ label, value, onChange }: ColorSwatchProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs font-rajdhani text-muted-foreground uppercase tracking-wider">
        {label}
      </span>
      <div className="flex items-center gap-2">
        <span className="font-mono-tech text-xs text-muted-foreground">
          {value.toUpperCase()}
        </span>
        <label className="relative cursor-pointer">
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
          />
          <div
            className="w-8 h-8 rounded-sm border-2 border-border hover:border-primary transition-colors"
            style={{ backgroundColor: value }}
          />
        </label>
      </div>
    </div>
  );
}

interface SelectButtonsProps<T extends string> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}

function SelectButtons<T extends string>({
  options,
  value,
  onChange,
}: SelectButtonsProps<T>) {
  return (
    <div className="grid grid-cols-2 gap-1">
      {options.map((opt) => (
        <button
          type="button"
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`px-2 py-1.5 text-xs font-racing tracking-wider transition-all ${
            value === opt.value
              ? "bg-primary text-primary-foreground neon-glow-red"
              : "bg-muted text-muted-foreground hover:bg-secondary hover:text-foreground border border-border"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export function CustomizationPanel({
  customization,
  onChange,
  focusedSlider: _focusedSlider,
  onSliderFocus: _onSliderFocus,
}: CustomizationPanelProps) {
  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-5">
        {/* COLORS */}
        <section>
          <div className="section-label mb-3 flex items-center gap-2">
            <div className="w-2 h-2 bg-primary" />
            COLORS
          </div>
          <div className="space-y-3">
            <ColorSwatch
              label="Body"
              value={customization.bodyColor}
              onChange={(v) => onChange({ bodyColor: v })}
            />
            <ColorSwatch
              label="Accent"
              value={customization.accentColor}
              onChange={(v) => onChange({ accentColor: v })}
            />
            <ColorSwatch
              label="Decal"
              value={customization.decalColor}
              onChange={(v) => onChange({ decalColor: v })}
            />
            <ColorSwatch
              label="Wheel"
              value={customization.wheelColor}
              onChange={(v) => onChange({ wheelColor: v })}
            />
            <ColorSwatch
              label="Seat"
              value={customization.seatColor}
              onChange={(v) => onChange({ seatColor: v })}
            />
            <ColorSwatch
              label="Frame"
              value={customization.frameColor}
              onChange={(v) => onChange({ frameColor: v })}
            />
            <ColorSwatch
              label="Engine"
              value={customization.engineAccentColor}
              onChange={(v) => onChange({ engineAccentColor: v })}
            />
            <ColorSwatch
              label="Windshield"
              value={customization.windshieldTint}
              onChange={(v) => onChange({ windshieldTint: v })}
            />
          </div>
        </section>

        <div className="border-t border-border" />

        {/* RACING NUMBER */}
        <section>
          <div className="section-label mb-3 flex items-center gap-2">
            <div className="w-2 h-2 bg-accent" />
            RACING NUMBER
          </div>
          <Input
            value={customization.racingNumber}
            onChange={(e) =>
              onChange({ racingNumber: e.target.value.slice(0, 3) })
            }
            maxLength={3}
            className="font-racing text-center text-2xl h-12 bg-muted border-border text-foreground tracking-widest"
            placeholder="46"
          />
        </section>

        <div className="border-t border-border" />

        {/* WHEEL STYLE */}
        <section>
          <div className="section-label mb-3 flex items-center gap-2">
            <div className="w-2 h-2 bg-neon-cyan" />
            WHEEL STYLE
          </div>
          <SelectButtons
            options={WHEEL_STYLES}
            value={customization.wheelStyle}
            onChange={(v) => onChange({ wheelStyle: v })}
          />
        </section>

        <div className="border-t border-border" />

        {/* FAIRING SHAPE */}
        <section>
          <div className="section-label mb-3 flex items-center gap-2">
            <div className="w-2 h-2 bg-neon-yellow" />
            FAIRING SHAPE
          </div>
          <SelectButtons
            options={FAIRING_SHAPES}
            value={customization.fairingShape}
            onChange={(v) => onChange({ fairingShape: v })}
          />
        </section>

        <div className="border-t border-border" />

        {/* EXHAUST */}
        <section>
          <div className="section-label mb-3 flex items-center gap-2">
            <div className="w-2 h-2 bg-primary" />
            EXHAUST STYLE
          </div>
          <SelectButtons
            options={EXHAUST_STYLES}
            value={customization.exhaustStyle}
            onChange={(v) => onChange({ exhaustStyle: v })}
          />
        </section>

        <div className="border-t border-border" />

        {/* EXTRAS */}
        <section>
          <div className="section-label mb-3 flex items-center gap-2">
            <div className="w-2 h-2 bg-neon-green" />
            EXTRAS
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-rajdhani uppercase tracking-wider text-muted-foreground">
                Carbon Fiber Accents
              </Label>
              <Switch
                checked={customization.carbonFiberAccents}
                onCheckedChange={(v) => onChange({ carbonFiberAccents: v })}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-xs font-rajdhani uppercase tracking-wider text-muted-foreground">
                Sponsor Badge
              </Label>
              <Switch
                checked={customization.sponsorBadge}
                onCheckedChange={(v) => onChange({ sponsorBadge: v })}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-xs font-rajdhani uppercase tracking-wider text-muted-foreground">
                Lowered Suspension
              </Label>
              <Switch
                checked={customization.loweredSuspension}
                onCheckedChange={(v) => onChange({ loweredSuspension: v })}
              />
            </div>
          </div>
        </section>
      </div>
    </ScrollArea>
  );
}
