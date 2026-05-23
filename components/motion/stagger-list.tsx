"use client";

import {
  staggerContainer,
  staggerItem,
} from "@/components/motion/motion-presets";
import { cn } from "@/lib/utils";
import { motion, type HTMLMotionProps } from "framer-motion";

type StaggerListProps = HTMLMotionProps<"ul">;

export function StaggerList({ className, children, ...props }: StaggerListProps) {
  return (
    <motion.ul
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className={cn(className)}
      {...props}
    >
      {children}
    </motion.ul>
  );
}

type StaggerItemProps = HTMLMotionProps<"li">;

export function StaggerItem({ className, children, ...props }: StaggerItemProps) {
  return (
    <motion.li variants={staggerItem} className={cn(className)} {...props}>
      {children}
    </motion.li>
  );
}
