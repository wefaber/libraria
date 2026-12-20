import { LazyMotion, MotionConfig, domMax } from "motion/react";
import { AppShell } from "@/components/AppShell";

export default function App() {
  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <AppShell />
      </MotionConfig>
    </LazyMotion>
  );
}
