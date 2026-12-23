import { useEffect, useRef, useState } from "react";

const random = (min, max) => min + Math.random() * (max - min);

function jump(smiley, spin, model, intro = false) {
    const direction = Math.random() < 0.5 ? -1 : 1;
    const height = intro ? 15 : spin ? random(11, 15) : random(6, 10);
    const tilt = direction * (spin ? 3 : random(4, 9));
    const frame = (offset, y, angle, scaleX = 1, scaleY = 1) => ({
        offset,
        transform: `translateY(${y}px) rotate(${angle}deg) scale(${scaleX}, ${scaleY})`,
    });
    const animation = smiley.animate([
        frame(0, 0, 0),
        frame(0.15, 2, -tilt, 1.06, 0.91),
        frame(0.22, -height * 0.4, -tilt / 2, 0.96, 1.06),
        frame(0.32, -height * 0.84, tilt / 2),
        frame(0.43, -height, tilt),
        frame(0.54, -height * 0.86, tilt / 2),
        frame(0.65, -height * 0.4, 0, 0.97, 1.04),
        { ...frame(0.72, 1.5, 0, 1.06, 0.93), easing: "ease-out" },
        frame(0.86, -1.5, tilt * 0.3, 0.99, 1.02),
        frame(1, 0, 0),
    ], { delay: intro ? 350 : 0, duration: intro ? 1650 : spin ? random(1300, 1550) : random(620, 820) });
    if (spin) model?.spin(animation, direction);
    return animation;
}

export default function useDotMotion(root, isOpen, intro, finishIntro) {
    const [model, setModel] = useState(null);
    // Changing renderers should not restart a jump already in progress.
    const activeModel = useRef(null);
    useEffect(() => {
        // Show the lightweight SVG immediately, then upgrade to Three.js on first user interaction or when opened.
        if (navigator.connection?.saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        let disposed = false;
        let started = false;
        let instance;
        const events = ["pointermove", "pointerdown", "touchstart", "scroll", "keydown"];
        const load = async () => {
            if (started || disposed) return;
            started = true;
            for (const ev of events) window.removeEventListener(ev, load);
            try {
                const { createDotModel } = await import("./dotModel");
                if (disposed) return;
                const canvas = document.createElement("canvas");
                canvas.className = "chatbot__dot";
                if (!canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" })) return;
                instance = createDotModel(canvas);
                activeModel.current = instance;
                setModel(instance);
            } catch {
                // Keep the interactive SVG if WebGL or the optional chunk is unavailable.
            }
        };
        for (const ev of events) window.addEventListener(ev, load, { once: true, passive: true });
        return () => {
            disposed = true;
            for (const ev of events) window.removeEventListener(ev, load);
            activeModel.current = null;
            instance?.dispose();
        };
    }, []);

    useEffect(() => {
        const element = root.current;
        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const launcher = element.querySelector(".chatbot__launcher");
        const smiley = launcher.querySelector(".chatbot__character");
        let timer, blinkTimer, blinkEnd, jumpTimer, animation;
        let hops = 1;
        let last = -1;
        let near = launcher.matches(":hover");
        const resting = () => intro || isOpen || near || document.hidden || motion.matches;
        const pose = (x = 0, y = 0, angle = 0, stretch = 1, duration = 1200) => {
            element.style.setProperty("--dot-duration", `${duration}ms`);
            element.style.setProperty("--dot-x", `${x}px`);
            element.style.setProperty("--dot-y", `${y}px`);
            element.style.setProperty("--dot-angle", `${angle}deg`);
            element.style.setProperty("--dot-stretch", stretch);
        };
        const schedule = () => {
            clearTimeout(timer);
            if (resting()) return;
            timer = setTimeout(() => {
                if (!resting()) {
                    let next;
                    do { next = Math.floor(Math.random() * 5); } while (next === last);
                    last = next;
                    const duration = random(900, 2300);
                    if (next === 0) pose(0, 0, 0, 1, duration);
                    if (next === 1) pose(random(-2, 2), random(-4, -1), random(-5, 5), 1, duration);
                    if (next === 2) pose(random(-3, 3), 0, random(-8, 8), 1, duration);
                    if (next === 3) pose(0, -1, random(-2, 2), random(0.975, 1.025), duration);
                    if (next === 4) pose(0, 1, 0, 0.98, duration);
                }
                schedule();
            }, random(3500, 11000));
        };
        const scheduleJump = () => {
            clearTimeout(jumpTimer);
            if (resting()) return;
            jumpTimer = setTimeout(() => {
                if (resting()) return;
                // Leave one or two small hops between full turns.
                const spin = hops >= 2 || (hops === 1 && Math.random() < 0.5);
                hops = spin ? 0 : hops + 1;
                clearTimeout(timer);
                pose(0, 0, 0, 1, 180);
                animation = jump(smiley, spin, activeModel.current);
                schedule();
                scheduleJump();
            }, random(12000, 26000));
        };
        const blink = () => {
            blinkTimer = setTimeout(() => {
                if (!document.hidden && !motion.matches) {
                    activeModel.current?.blink();
                    element.style.setProperty("--dot-blink", "0.1");
                    blinkEnd = setTimeout(() => element.style.setProperty("--dot-blink", "1"), random(100, 170));
                }
                blink();
            }, random(2500, 8500));
        };
        const enter = () => {
            near = true;
            clearTimeout(timer);
            clearTimeout(jumpTimer);
            if (!intro && animation?.playState === "running") animation.updatePlaybackRate(2);
            pose(0, -2, random(-4, 4), 1, 450);
        };
        const leave = () => { near = false; pose(); schedule(); scheduleJump(); };
        const reset = () => {
            animation?.cancel();
            pose();
            if (intro && !isOpen && !document.hidden) {
                if (motion.matches) finishIntro();
                else {
                    animation = jump(smiley, true, activeModel.current, true);
                    animation.onfinish = finishIntro;
                }
            }
            schedule();
            scheduleJump();
        };
        launcher.addEventListener("pointerenter", enter);
        launcher.addEventListener("pointerleave", leave);
        document.addEventListener("visibilitychange", reset);
        motion.addEventListener("change", reset);
        reset();
        blink();
        return () => {
            animation?.cancel();
            clearTimeout(jumpTimer);
            clearTimeout(timer); clearTimeout(blinkTimer); clearTimeout(blinkEnd);
            launcher.removeEventListener("pointerenter", enter);
            launcher.removeEventListener("pointerleave", leave);
            document.removeEventListener("visibilitychange", reset);
            motion.removeEventListener("change", reset);
            element.style.setProperty("--dot-blink", "1");
        };
    }, [root, isOpen, intro, finishIntro]);

    return model;
}
