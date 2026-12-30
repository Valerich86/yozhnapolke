"use client";

import Image from "next/image";
import { TEXT_ABOUT_1, TEXT_ABOUT_2, TEXT_ABOUT_3 } from "../../lib/text";
import Headline from "../UI/headline";
import TextBlock from "../UI/text-block";

export default function About() {
  return (
    <section className="w-full x-spacing mt-20 space-y-20 relative">
      <Headline text="О нас" textColor="text-c4" />
      <TextBlock text={TEXT_ABOUT_1} intro="Ёж на полке" />
      <TextBlock text={TEXT_ABOUT_2} intro="Фигурка" />
      <TextBlock text={TEXT_ABOUT_3} intro="Почему мы?" />
    </section>
  );
}
