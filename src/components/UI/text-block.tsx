"use client";

import { motion } from "framer-motion";
import { font_logo } from "../../lib/fonts";

interface Props {
  intro?: string;
  text: string;
}

export default function TextBlock({ intro, text }: Props) {
  return (
    <motion.p
      initial={{ opacity: 0, y: 100 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false }}
      transition={{ duration: 0.3, delay: 0.2 }}
    >
      {intro && (
        <span
          className={`${font_logo.className} text-shadow-lg text-primary text-shadow-secondary bg-linear-to-bl from-transparent from-50% to-c5 to-50% px-2 text-lg md:text-3xl`}
        >
          {intro}
        </span>
      )}
      {text}
    </motion.p>
  );
}
