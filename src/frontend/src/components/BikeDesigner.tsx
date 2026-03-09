import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Palette, RotateCcw, Save, Settings2 } from "lucide-react";
import React, { useState } from "react";
import { useBikeCustomization } from "../hooks/useBikeCustomization";
import { BikeCanvas } from "./BikeCanvas";
import { CustomizationPanel } from "./CustomizationPanel";
import { SaveLoadPanel } from "./SaveLoadPanel";

interface BikeDesignerProps {
  focusedSlider: string | null;
  onSliderFocus: (name: string | null) => void;
}

export function BikeDesigner({
  focusedSlider,
  onSliderFocus,
}: BikeDesignerProps) {
  const {
    customization,
    updateCustomization,
    resetCustomization,
    loadCustomization,
  } = useBikeCustomization();
  const [activeTab, setActiveTab] = useState("customize");

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-racing text-lg text-primary tracking-widest">
            BIKE DESIGNER
          </h2>
          <p className="text-xs text-muted-foreground font-rajdhani uppercase tracking-wider">
            CUSTOMIZE YOUR RACE MACHINE
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={resetCustomization}
          className="border-border text-muted-foreground hover:text-foreground font-racing text-xs tracking-wider"
        >
          <RotateCcw className="w-3 h-3 mr-1" />
          RESET
        </Button>
      </div>

      {/* Bike Preview */}
      <div
        className="hud-panel relative overflow-hidden"
        style={{ minHeight: "220px" }}
      >
        <div className="absolute top-2 left-3 section-label z-10">
          LIVE PREVIEW
        </div>
        <div className="absolute top-2 right-3 z-10">
          <span className="font-mono-tech text-xs text-neon-green animate-pulse-neon">
            ● LIVE
          </span>
        </div>
        <div className="pt-6">
          <BikeCanvas customization={customization} />
        </div>
        {/* Speed stripes decoration */}
        <div className="absolute bottom-0 left-0 right-0 h-1 speed-stripes opacity-50" />
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex-1 flex flex-col min-h-0"
      >
        <TabsList className="grid grid-cols-2 bg-muted border border-border h-9">
          <TabsTrigger
            value="customize"
            className="font-racing text-xs tracking-wider data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <Palette className="w-3 h-3 mr-1" />
            CUSTOMIZE
          </TabsTrigger>
          <TabsTrigger
            value="save"
            className="font-racing text-xs tracking-wider data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <Save className="w-3 h-3 mr-1" />
            SAVE / LOAD
          </TabsTrigger>
        </TabsList>

        <TabsContent value="customize" className="flex-1 min-h-0 mt-2">
          <div className="hud-panel h-full" style={{ minHeight: "300px" }}>
            <CustomizationPanel
              customization={customization}
              onChange={updateCustomization}
              focusedSlider={focusedSlider}
              onSliderFocus={onSliderFocus}
            />
          </div>
        </TabsContent>

        <TabsContent value="save" className="flex-1 min-h-0 mt-2">
          <div className="hud-panel h-full p-4" style={{ minHeight: "300px" }}>
            <SaveLoadPanel
              type="bike"
              currentData={customization}
              onLoad={(data) => loadCustomization(data)}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
