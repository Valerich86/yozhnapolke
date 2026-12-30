"use client";

import { useEffect, useState, ReactNode } from "react";
import Printer1 from "./printer";
import Printer2 from "./printer-2";
import Printer3 from "./printer-3";
import Printer4 from "./printer-4";

const ANIMS: ReactNode[] = [
  <Printer1 />,
  <Printer2 />,
  <Printer3 />,
  <Printer4 />,
];
const INTERVAL = 30_000;

export default function Decor() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(
      () => setIdx((i) => (i + 1) % ANIMS.length),
      INTERVAL,
    );
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="h-screen overflow-hidden -z-10 fixed inset-0 bg-linear-to-br from-primary from-70% to-c4">
      {ANIMS[idx]}
    </div>
  );
}
