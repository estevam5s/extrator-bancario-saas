"use client";
import { useEffect, useRef } from "react";

// Barra de progresso da rolagem no topo, na cor da marca (laranja). O brilho de fundo
// foi tirado no redesenho de 20/12/2026: no fundo creme ele só sujava a cor.
export function ScrollFX() {
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const p = max > 0 ? Math.min(1, doc.scrollTop / max) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);
  return (
    <>
      <div ref={barRef} aria-hidden style={{ position: "fixed", left: 0, right: 0, top: 0, height: 3, transformOrigin: "left", transform: "scaleX(0)", zIndex: 60, background: "#ff4f01" }} />
    </>
  );
}
