// components/FogSmoke.tsx
export default function FogSmoke() {
  return (
    <section className="fixed inset-0 h-screen overflow-hidden -z-10 bg-secondary">
      {/* Тело дыма: несколько мягких пятен под общим фильтром */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          {/* Радиальный градиент — «облако»: плотное в центре, тает к краям */}
          <radialGradient id="puff">
            <stop offset="0%" stopColor="rgba(240,158,43,0.35)" />
            <stop offset="60%" stopColor="rgba(240,158,43,0.12)" />
            <stop offset="100%" stopColor="rgba(240,158,43,0)" />
          </radialGradient>

          <filter id="smoke" x="-30%" y="-30%" width="160%" height="160%"
                  color-interpolation-filters="sRGB">
            {/* Шум: низкая частота = крупные «клубы», 2 октавы = мягкая структура.
                baseFrequency качается — дым не замирает */}
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.008 0.014"
              numOctaves="2"
              seed="7"
              result="noise"
            >
              <animate
                attributeName="baseFrequency"
                dur="40s"
                values="0.008 0.014; 0.011 0.010; 0.008 0.014"
                repeatCount="indefinite"
              />
            </feTurbulence>

            {/* Смещаем пятна по полю шума — они «плывут» рваными клочьями */}
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="140"
              xChannelSelector="R"
              yChannelSelector="G"
            />

            {/* Большой blur добивает остатки резких краёв */}
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>

        {/* Пятна дыма. Дрейфуют CSS-анимацией, фильтр — общий на группу */}
        <g filter="url(#smoke)">
          <ellipse className="puff puff-1" cx="400" cy="550" rx="420" ry="180" fill="url(#puff)" />
          <ellipse className="puff puff-2" cx="900" cy="620" rx="520" ry="200" fill="url(#puff)" />
          <ellipse className="puff puff-3" cx="1200" cy="480" rx="360" ry="160" fill="url(#puff)" />
          <ellipse className="puff puff-4" cx="200" cy="380" rx="300" ry="140" fill="url(#puff)" />
        </g>
      </svg>

      <div className="relative z-10 flex h-full items-center justify-center p-8">
        {/* контент */}
      </div>
    </section>
  );
}
