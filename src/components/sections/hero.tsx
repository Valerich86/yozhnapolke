"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useSwipeable } from "react-swipeable";
import { motion } from "framer-motion";
import Link from "next/link";
import GlassBlock from "../UI/glass-block";
import Headline from "../UI/headline";

const SPRING = { type: "spring" as const, stiffness: 400, damping: 20 };
const AUTOPLAY_MS = 10000;

const slides = [
  {
    url_desktop: "/slide-1-d.png",
    url_mobile: "/slide-1-m.png",
    title1: "Подарок,",
    title2: "который не спрячешь в ящик",
    text: "Cувенирная фигурка по вашей фотографии",
  },
  {
    url_desktop: "/slide-2-d.png",
    url_mobile: "/slide-2-m.png",
    title1: "Кто вы есть или кем хотели бы быть?",
    title2: "Услышим, слепим, упакуем",
    text: "Одиночные или групповые фигурки разных размеров и стилей в подарок близким и себе",
  },
  {
    url_desktop: "/slide-3-d.jpg",
    url_mobile: "/slide-3-m.png",
    title1: "Прикоснись к любимцу,",
    title2: "даже когда он спит в другом конце квартиры",
    text: "Фигурка питомца в стиле чиби, аниме, реализм и др.",
  },
];

export default function Hero() {
  const length = slides.length;
  // page — позиция в ленте без нормализации: она растёт/падает свободно,
  // а слайды рендерим модульно вокруг неё
  const [page, setPage] = useState(0);
  const [play, setPlay] = useState(true);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const current = ((page % length) + length) % length;
  // в ленте держим только текущий слайд и соседей — так работает бесконечная прокрутка в обе стороны
  const visiblePages = [page - 1, page, page + 1];

  const resetTimer = () => {
    if (!play) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setPage((p) => p + 1);
    }, AUTOPLAY_MS);
  };

  useEffect(() => {
    if (!play) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    resetTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [play]);

  const handleClickNav = (index: number) => {
    setPage((p) => {
      const cur = ((p % length) + length) % length;
      let diff = index - cur;
      // по точкам идём в ближайшую сторону, чтобы лента не проезжала полкомплекта
      if (diff > length / 2) diff -= length;
      if (diff < -length / 2) diff += length;
      return p + diff;
    });
    resetTimer();
  };

  const swipeHandlers = useSwipeable({
    onSwipedLeft: () => {
      setPage((p) => p + 1);
      resetTimer();
    },
    onSwipedRight: () => {
      setPage((p) => p - 1);
      resetTimer();
    },
    delta: 10,
    trackMouse: true,
  });

  return (
    <section id="hero" className="w-full h-screen relative pt-15">
      <div
        className="w-full h-full relative overflow-hidden bg-linear-to-br from-c5 from-50% to-50% to-primary/80 cursor-grab active:cursor-grabbing border-b-4  border-secondary"
        {...swipeHandlers}
      >
        <motion.div
          className="relative h-full w-full"
          animate={{ x: `-${page * 100}%` }}
          transition={SPRING}
        >
          {visiblePages.map((p) => {
            const item = slides[((p % length) + length) % length];
            const isActive = p === page;
            return (
              <div
                key={p}
                style={{ left: `${p * 100}%` }}
                className={`absolute top-0 h-full w-full ${
                  isActive ? "" : "pointer-events-none"
                }`}
              >
                <div className="w-full h-full overflow-hidden relative border-x-2 border-secondary">
                  <Image
                    src={item.url_desktop}
                    alt="hedgehog-logo"
                    loading="eager"
                    width={1920}
                    height={1080}
                    className="h-full w-full object-cover hidden animate-image-desktop xl:block pointer-events-none select-none"
                  />
                  <Image
                    src={item.url_mobile}
                    alt="hedgehog-logo"
                    loading="eager"
                    width={1920}
                    height={1080}
                    className="h-full w-full object-cover xl:hidden animate-image-mobile pointer-events-none select-none"
                  />
                  <div className="w-full absolute top-[10%] xl:top-[15%] text-center xl:text-left x-spacing overflow-hidden">
                    <Headline text={item.title1 || ""} animated />
                    <Headline text={item.title2 || ""} animated />
                    <p className="mt-10 xl:mt-20 text-c4 text-shadow-lg text-shadow-secondary xl:w-[40%]">
                      {item.text}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </motion.div>

        <div className="absolute w-full x-spacing left-0 bottom-[5%] xl:bottom-[15%] flex justify-center xl:justify-start">
          <button className="button">
            <Link href={"/"}>Заказать</Link>
          </button>
        </div>
        <div className="w-fit absolute left-1/2 -translate-x-1/2 top-[2%] flex gap-3">
          {slides.map((_, index) => (
            <div
              key={index}
              onClick={() => handleClickNav(index)}
              className={`w-2 h-2 rounded-full transition-all duration-300 cursor-pointer bg-accent
                ${current === index ? "ring-primary ring-4" : "ring-secondary ring-1"}`}
            ></div>
          ))}
        </div>
      </div>
    </section>
  );
}
