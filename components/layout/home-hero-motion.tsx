"use client";

import { FadeIn } from "@/components/motion/fade-in";
import type { ReactNode } from "react";

type HomeHeroMotionProps = {
  children: ReactNode;
};

export function HomeHeroMotion({ children }: HomeHeroMotionProps) {
  return (
    <FadeIn className="w-full max-w-2xl text-center space-y-8 mx-auto">
      {children}
    </FadeIn>
  );
}
