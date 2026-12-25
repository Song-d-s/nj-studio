import React from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame, useVideoConfig } from "remotion";
import {
  FlutedGlassSlatsBackdrop,
  WireframeStrokeLogoReveal,
  LaserBeforeAfterWipe,
  StickyRailScrollShowcase,
  DottedParticleHemisphere,
  CurvedArcStepper,
  VerticalSlotWordRoller,
} from "./index";

const ShowcaseRoot: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  // Switch active primitive every 1 second (60 frames)
  const activeIndex = Math.floor(currentSec) % 7;

  return (
    <AbsoluteFill style={{ backgroundColor: "#07080B" }}>
      {activeIndex === 0 && <FlutedGlassSlatsBackdrop />}
      {activeIndex === 1 && <WireframeStrokeLogoReveal />}
      {activeIndex === 2 && <LaserBeforeAfterWipe />}
      {activeIndex === 3 && <StickyRailScrollShowcase />}
      {activeIndex === 4 && <DottedParticleHemisphere />}
      {activeIndex === 5 && <CurvedArcStepper />}
      {activeIndex === 6 && <VerticalSlotWordRoller />}
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => {
  return (
    <Composition
      id="DocV9DarkGoldShowcase"
      component={ShowcaseRoot}
      durationInFrames={420}
      fps={60}
      width={1920}
      height={1080}
    />
  );
};

registerRoot(Root);
