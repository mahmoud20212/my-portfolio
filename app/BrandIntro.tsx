"use client";

import { useEffect, useRef } from "react";

export default function BrandIntro({children}: {children: React.ReactNode}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    const layer = ref.current!;
    const art = layer.firstElementChild!;
    if (!root.dataset.intro) return;
    let logo: SVGSVGElement | null = null;
    layer.dataset.ready = "true";
    let copy: HTMLDivElement | null = null;
    let flight: Animation | undefined;
    let frame = 0;
    let timer = 0;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const finish = () => {
      delete root.dataset.intro;
      cleanup();
    };
    function fly() {
      if (flight) return;
      cancelAnimationFrame(frame);
      logo = document.querySelector<SVGSVGElement>(".grid-bar .nav-logo");
      const [m,o] = Array.from(art.querySelectorAll("path[mask]"), p => p.getBoundingClientRect());
      const target = logo?.getBoundingClientRect();
      if (!logo || !target?.width || !m?.width || !o?.width) {
        frame = requestAnimationFrame(fly);
        return;
      }
      clearTimeout(timer);
      const x = (m.left + o.right - target.left - target.right) / 2;
      const y = (o.top + o.bottom - target.top - target.bottom) / 2;
      const scale = (o.right - m.left) / (target.width * 1933 / 2155);
      copy = document.createElement("div");
      copy.className = "flying-logo";
      const mark = logo.cloneNode(true) as SVGSVGElement;
      mark.removeAttribute("class");
      copy.append(mark);
      copy.style.cssText = `left:${target.left}px;top:${target.top}px;width:${target.width}px;height:${target.height}px;color:black`;
      layer.append(copy);
      logo.style.opacity = "0";
      layer.classList.add("is-leaving");
      flight = copy.animate([
        {transform:`translate(${x}px,${y}px) scale(${scale})`},
        {transform:`translate(${x*.52}px,${y*.72}px) scale(${(scale+1)/2})`},
        {transform:"none"},
      ], {duration:1240, delay:174, easing:"cubic-bezier(.65,0,.2,1)", fill:"both"});
      flight.onfinish = finish;
      timer = window.setTimeout(finish, 2200);
    }
    const role = art.querySelector(".role")!;
    timer = window.setTimeout(finish, 6000);
    function cleanup() {
      cancelAnimationFrame(frame);
      if (flight) {
        flight.onfinish = null;
        flight.cancel();
      }
      if (logo) logo.style.opacity = "";
      copy?.remove();
      layer.classList.remove("is-leaving");
      delete layer.dataset.ready;
      window.clearTimeout(timer);
      window.removeEventListener("keydown",finish);
      layer.removeEventListener("click",finish);
      motion.removeEventListener("change",finish);
      role.removeEventListener("animationend",fly);
    }
    window.addEventListener("keydown",finish);
    layer.addEventListener("click",finish);
    motion.addEventListener("change",finish);
    role.addEventListener("animationend",fly,{once:true});
    // The SVG can finish drawing before React hydrates on a cold load.
    if (role.getAnimations?.().some(animation => animation.playState === "finished")) {
      frame = requestAnimationFrame(fly);
    }
    return cleanup;
  }, []);
  return <div ref={ref} className="brand-intro" aria-hidden="true">{children}</div>;
}
