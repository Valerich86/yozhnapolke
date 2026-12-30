"use client";

import Link from "next/link";
import Image from "next/image";
import { FaFilesPinwheel } from "react-icons/fa6";
import { font_logo } from "../../lib/fonts";

export default function Logo() {
  return (
    <Link
      href="/#hero"
      className={
        `${font_logo.className} flex relative items-center text-2xl w-fit
        cursor-pointer bg-linear-to-bl from-transparent from-50% to-c5 to-50%`}
    >
      <div className="origin-center grid w-5 place-items-center">
        <FaFilesPinwheel
          size={25}
          className="animate-logo-spin [grid-area:1/1]"
        />
        <span className="animate-logo-letter [grid-area:1/1]">Ё</span>
      </div>
      <span>ж на полке</span>
    </Link>
  );
}
