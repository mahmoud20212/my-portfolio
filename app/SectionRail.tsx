"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "./Language";
import styles from "./rail.module.css";

type Stop = { label: string; target: HTMLElement };

export default function SectionRail({path}: {path: string}) {
  const {ar} = useLanguage();
  const [stops,setStops] = useState<Stop[]>([]);
  const [active,setActive] = useState(0);
  const [show,setShow] = useState(false);
  const [right,setRight] = useState(false);

  useEffect(() => {
    const main = document.getElementById("home");
    if (!main) return;
    const media = matchMedia("(min-width: 801px) and (min-height: 400px)");
    const header = main.querySelector("header");
    let items: Stop[] = [];
    let current = -1, frame = 0, timer = 0;
    function update() {
      frame = 0;
      if (!media.matches || !items.length) return;
      const edge = header?.getBoundingClientRect().bottom ?? 0;
      const threshold = edge + (innerHeight-edge)*.3;
      let next = 0;
      for (let i=1; i<items.length; i++) {
        if (items[i].target.getBoundingClientRect().top <= threshold) next = i;
      }
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) next = items.length-1;
      if (next === current) return;
      if (current !== -1) {
        clearTimeout(timer);
        setShow(true);
        timer = window.setTimeout(()=>setShow(false),2000);
      }
      current = next;
      setActive(next);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function visibleText(el?: Element | null) {
      if (!el) return "";
      const active = el.querySelector(ar ? ".lang-ar" : ".lang-en");
      return (active?.textContent ?? el.textContent ?? "").trim();
    }
    function collect() {
      if (!main) return;
      const first = path === "/" ? (ar ? "الرئيسية" : "Home")
        : path === "/about" ? (ar ? "عنّي" : "About")
        : visibleText(Array.from(main.querySelectorAll("h1")).find(title => title.getClientRects().length));
      const list: Stop[] = first ? [{target:main,label:first}] : [];
      main.querySelectorAll<HTMLElement>("section, .archive-grid, .project-photos img:nth-child(2)").forEach(target=>{
        // Next can keep previous routes mounted but hidden during navigation.
        if (target.classList.contains("intro-hero") || !target.getClientRects().length) return;
        const label = target.id === "contact" ? (ar ? "تواصل" : "Contact")
          : target.matches(".archive-grid") ? (ar ? "معرض المشاريع" : "Project gallery")
          : target.matches("img") ? (ar ? "صور المشروع" : "Project screenshots")
          : visibleText(target.querySelector("h2"));
        if (label) list.push({target,label});
      });
      if (items.length === list.length && items.every((item,i)=>item.target===list[i].target && item.label===list[i].label)) return;
      items = list;
      setStops(items);
      schedule();
    }
    const observer = new MutationObserver(collect);
    observer.observe(main,{childList:true,subtree:true,characterData:true,attributeFilter:["hidden","style"]});
    function measure() {
      const root = document.documentElement;
      setRight(innerWidth > root.clientWidth && root.getBoundingClientRect().left > 0);
      schedule();
    }
    const resize = new ResizeObserver(measure);
    resize.observe(main);
    resize.observe(document.documentElement);
    collect();
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",measure);
    return ()=>{
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      window.removeEventListener("scroll",schedule);
      window.removeEventListener("resize",measure);
    };
  },[path,ar]);

  if (stops.length < 2) return null;
  return (
    <nav className={styles.rail} data-side={right ? "right" : "left"} aria-label={ar ? "أقسام الصفحة" : "Page sections"}>
      {stops.map(({target,label},i)=>(
        <button key={i + ":" + label} type="button" aria-current={i===active ? "location" : undefined}
          onClick={()=>{
            const offset = document.querySelector(".grid-bar")?.getBoundingClientRect().height ?? 0;
            window.scrollTo({top:i===0 ? 0 : scrollY+target.getBoundingClientRect().top-offset,
              behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
          }}>
          <span className={show && i===active ? styles.visible : undefined}>{label}</span>
        </button>
      ))}
    </nav>
  );
}
