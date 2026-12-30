// components/MorphBlob.tsx
export default function MorphBlob() {
  return (
    <section className="relative h-screen overflow-hidden bg-[#181C1C]">
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="blobFill" cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="rgba(247,183,92,0.55)" />
            <stop offset="45%" stopColor="rgba(240,158,43,0.35)" />
            <stop offset="100%" stopColor="rgba(143,78,11,0.12)" />
          </radialGradient>

          {/* Мягкость силуэта: лёгкий blur + опционально шум, чтобы край «дышал» */}
          <filter id="softBlob" x="-20%" y="-20%" width="140%" height="140%"
                  colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>

        {/* Слой 1: большая фигура, медленно текёт */}
        <path
          fill="url(#blobFill)"
          filter="url(#softBlob)"
        >
          <animate
            attributeName="d"
            dur="22s"
            repeatCount="indefinite"
            calcMode="spline"
            keyTimes="0; 0.33; 0.66; 1"
            keySplines="0.4 0 0.6 1; 0.4 0 0.6 1; 0.4 0 0.6 1"
            values="
              M 720 120 C 1010 120, 1240 330, 1240 560
                        C 1240 790, 1010 900, 760 880
                        C 510 860, 260 760, 240 560
                        C 220 360, 430 120, 720 120 Z;

              M 760 160 C 1050 180, 1260 380, 1200 580
                        C 1140 780, 940 920, 720 880
                        C 500 840, 300 720, 300 540
                        C 300 340, 470 140, 760 160 Z;

              M 680 100 C 980 100, 1200 300, 1260 540
                        C 1320 780, 1060 880, 800 880
                        C 540 880, 320 800, 260 560
                        C 200 320, 380 100, 680 100 Z;

              M 720 120 C 1010 120, 1240 330, 1240 560
                        C 1240 790, 1010 900, 760 880
                        C 510 860, 260 760, 240 560
                        C 220 360, 430 120, 720 120 Z
            "
          />
        </path>

        {/* Слой 2: поменьше, в противофазе — глубина */}
        <path
          fill="url(#blobFill)"
          opacity="0.6"
          filter="url(#softBlob)"
        >
          <animate
            attributeName="d"
            dur="28s"
            repeatCount="indefinite"
            calcMode="spline"
            keyTimes="0; 0.5; 1"
            keySplines="0.4 0 0.6 1; 0.4 0 0.6 1"
            values="
              M 500 400 C 680 320, 900 360, 950 520
                        C 1000 680, 860 760, 680 740
                        C 500 720, 320 660, 300 540
                        C 280 420, 320 480, 500 400 Z;

              M 540 380 C 720 340, 880 400, 920 560
                        C 960 720, 800 780, 640 720
                        C 480 660, 340 620, 340 520
                        C 340 420, 360 420, 540 380 Z;

              M 500 400 C 680 320, 900 360, 950 520
                        C 1000 680, 860 760, 680 740
                        C 500 720, 320 660, 300 540
                        C 280 420, 320 480, 500 400 Z
            "
          />
        </path>
      </svg>

      <div className="relative z-10 flex h-full items-center justify-center p-8">
        {/* контент */}
      </div>
    </section>
  );
}
