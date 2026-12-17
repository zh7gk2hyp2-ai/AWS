import React from "react";
import { Composition } from "remotion";
import { DhawiAd, DHAWI_AD_FRAMES } from "./DhawiAd";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="DhawiAd"
      component={DhawiAd}
      durationInFrames={DHAWI_AD_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
