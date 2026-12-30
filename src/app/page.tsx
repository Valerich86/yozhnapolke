import FloatingBackground from "../components/animation/waves";
import About from "../components/sections/about";
import Hero from "../components/sections/hero";
import { font_logo } from "../lib/fonts";
import Image from "next/image";

export default function Home() {
  return (
    <main className="w-full">
      {/* <FloatingBackground /> */}
      <Hero />
      <About />
    </main>
  );
}
