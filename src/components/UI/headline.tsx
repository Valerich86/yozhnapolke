"use client";

import { motion } from "framer-motion";
import { font_accent } from "../../lib/fonts";

interface Props {
  text: string;
  startDelay?: number;
  textShadow?:
    | "text-shadow-secondary"
    | "text-shadow-white"
    | "text-shadow-primary"
    | "text-shadow-c4"
    | "text-shadow-c5";
  textColor?: "text-primary" | "text-secondary" | "text-c4" | "text-c5";
  animated?: boolean;
}

export default function Headline({
  text,
  startDelay = 1,
  textShadow = "text-shadow-secondary",
  textColor = "text-primary",
  animated = false
}: Props) {
  return (
    <motion.h1
      className={
        `${font_accent.className} ${textColor} ${textShadow}  
         block min-w-[0.5em] text-shadow-lg`
      }
      initial={{ opacity: animated ? 0 : 1, x: animated ? 200 : 0 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: false }}
      transition={{ type: "spring", stiffness: 400, damping: 20, delay: 0.2 }}
    >
      {text}
    </motion.h1>
  );
}
