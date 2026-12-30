import { ReactNode } from "react";

interface Props {
  children?: ReactNode;
  width?: string;
}

export default function GlassBlock({ children, width = "w-full" }: Props) {
  return (
    <div className={width}>
      <div
        className={`backdrop-blur-sm relative w-full p-4 flex items-center overflow-hidden
          bg-[radial-gradient(circle_at_top_right,rgba(24,28,28,0.65)_20%,rgba(24,28,28,0.45)_60%)]
          rounded-2xl border border-[#3A4242]`}
      >
        <div className="absolute inset-0 bg-noise-overlay" />
        {children}
      </div>
    </div>
  );
}
