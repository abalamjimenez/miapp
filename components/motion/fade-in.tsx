"use client";

import { fadeInUp } from "@/components/motion/motion-presets";
import { cn } from "@/lib/utils";
import { motion, type HTMLMotionProps } from "framer-motion";

type FadeInProps = HTMLMotionProps<"div"> & {
  delay?: number;
};

export function FadeIn({
  className,
  delay = 0,
  children,
  ...props
}: FadeInProps) {
  return (
    <motion.div
      initial={fadeInUp.initial}
      animate={fadeInUp.animate}
      transition={{ ...fadeInUp.transition, delay }}
      className={cn(className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}
