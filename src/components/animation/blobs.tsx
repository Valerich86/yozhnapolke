// components/GooBlobs.tsx
export default function GooBlobs() {
  const blobStyle = "blob bg-c4";

  return (
    <section className="h-screen overflow-hidden fixed inset-0 -z-10 bg-linear-to-br from-primary from-70% to-c4 flex justify-center items-center">
      {/* Фильтр объявляем один раз, сам svg нулевого размера */}
      <svg className="absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter
            id="goo"
            x="-15%"
            y="-15%"
            width="130%"
            height="130%"
          >
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation="12"
              result="blur"
            />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0
            0 1 0 0 0
            0 0 1 0 0
            0 0 0 22 -10"
              result="goo"
            />
            <feGaussianBlur in="goo" stdDeviation="3" result="prelight" />
            <feSpecularLighting
              in="prelight"
              surfaceScale="6"
              specularConstant="0.9"
              specularExponent="18"
              lightingColor="#FFE8C4"
              result="spec"
            >
              <feDistantLight azimuth="235" elevation="55" />
            </feSpecularLighting>
            <feComposite
              in="spec"
              in2="goo"
              operator="in"
              result="specClipped"
            />
            <feComposite
              in="goo"
              in2="specClipped"
              operator="arithmetic"
              k1="0"
              k2="1"
              k3="1"
              k4="0"
            />
          </filter>
        </defs>
      </svg>

      {/* Контейнер с фильтром — внутри него живут капли */}
      <div className="goo-field w-full h-full md:w-2/3 md:h-2/3 xl:w-1/2 xl:h-1/2">
        <div className={`${blobStyle} left-[15%] top-[30%] h-40 w-40`} />
        <div className={`${blobStyle} left-[45%] top-[55%] h-28 w-28`} />
        <div className={`${blobStyle} left-[65%] top-[25%] h-52 w-52`} />
        <div className={`${blobStyle} left-[75%] top-[60%] h-20 w-20`} />
        <div className={`${blobStyle} left-[30%] top-[70%] h-32 w-32`} />
      </div>
    </section>
  );
}
