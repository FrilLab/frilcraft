import { FlipCard } from "frilcraft/interactive/flip-card";
import { Animate, Stagger, ease, frameToTime, progressAt } from "frilcraft/motion/stagger";

export const sceneFrames = 90;
export const sceneFps = 30;

/** One frame of a three-second scene. It has no clock, so any frame can render first. */
export function VideoScene({ frame, fps }: { frame: number; fps: number }) {
  const time = frameToTime(frame, fps);
  const turn = ease(progressAt(time, { delay: 1500, duration: 1000 }), "ease-in-out");

  return (
    <div className="grid items-center gap-6 sm:grid-cols-2">
      <div>
        <Animate type="slide" distance={32} duration={700} time={time}>
          <h3 className="text-3xl font-bold tracking-tight">Three ways to focus</h3>
        </Animate>
        <Stagger as="ol" itemAs="li" className="mt-4 grid gap-2" type="slide" direction="right" delay={400} interval={200} duration={600} time={time}>
          <p>1. Pick one task</p>
          <p>2. Silence the rest</p>
          <p>3. Take real breaks</p>
        </Stagger>
      </div>
      <FlipCard
        progress={turn}
        front={<p className="text-xl font-semibold">How long?</p>}
        back={<p className="text-xl font-semibold">25 minutes</p>}
      />
    </div>
  );
}
