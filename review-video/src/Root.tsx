import { Composition } from "remotion";
import { Film, Narrated } from "./Film";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MySakuu-VO"
        component={Narrated}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={4365}
      />
      <Composition
        id="MySakuu"
        component={Film}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={4590}
      />
    </>
  );
};
