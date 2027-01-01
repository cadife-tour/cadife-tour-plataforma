import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// First unobstructed sky frame after the original cabin in each 24 fps clip.
const skyStart: Record<string, number> = {
  chile: 4.6,
  argentina: 4.3,
  brasil: 3.7,
  cruzeiros: 4.25,
  espanha: 4.7,
  franca: 4.65,
  italia: 3.5,
  peru: 2.9,
  portugal: 4.7,
  resorts: 3.4,
};

function ramp(progress: number, start: number, end: number) {
  const t = gsap.utils.clamp(0, 1, (progress - start) / (end - start));
  return t * t * (3 - 2 * t);
}

export function useFlight(scene: string, source: string) {
  const [atSea, setAtSea] = useState(false);
  const runway = useRef<HTMLDivElement>(null);
  const stages = useRef<HTMLOListElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  const card = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!runway.current || !stages.current || !video.current || !card.current) return;
    const root = runway.current,
      steps = stages.current,
      clip = video.current,
      targetCard = card.current;
    gsap.registerPlugin(ScrollTrigger);
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const cabin = root.querySelector<HTMLImageElement>("[data-cabin]")!;
      const stage = cabin.parentElement!;
      const explore = targetCard.parentElement!;
      const stops = root.querySelectorAll<HTMLAnchorElement>("[data-track] a");
      let step = -1;
      // The only destination still lives in Explore. Move its frame, never its pixels
      // between two copies. At the boundary the viewport and layout boxes coincide.
      function dock() {
        const top = explore.getBoundingClientRect().top;
        const distance = stage.clientHeight;
        const progress = gsap.utils.clamp(0, 1, 1 - top / distance);
        const fit = ramp(progress, 0, 1);
        root.style.setProperty("--rise", Math.min(distance, Math.max(0, distance - top)) + "px");
        root.style.setProperty("--overlay", String(1 - ramp(progress, 0, 0.34)));
        stage.inert = progress >= 0.34;
        explore.style.setProperty("--details", String(ramp(progress, 0.65, 0.97)));
        if (top <= 0.5) {
          delete targetCard.dataset.flying;
          return;
        }
        const bounds = targetCard.getBoundingClientRect();
        targetCard.dataset.flying = "";
        targetCard.style.setProperty("--card-bottom", bounds.bottom + "px");
        targetCard.style.setProperty("--card-top", bounds.top + "px");
        targetCard.style.setProperty("--frame-x", bounds.left * fit + "px");
        targetCard.style.setProperty("--frame-y", (bounds.top - top) * fit + "px");
        targetCard.style.setProperty(
          "--frame-w",
          gsap.utils.interpolate(document.documentElement.clientWidth, bounds.width, fit) + "px"
        );
        targetCard.style.setProperty(
          "--frame-h",
          gsap.utils.interpolate(distance, bounds.height, fit) + "px"
        );
      }
      const start = skyStart[scene] ?? 0;
      let requested = false;
      let ready = false;
      let shipVisible = false;
      let decodedTime = 0;
      let landing = 0;
      const playhead = { progress: 0 };

      // Coalesce rapid scroll changes while the decoder is still seeking.
      function seek() {
        if (!Number.isFinite(clip.duration) || clip.seeking) return;
        const target =
          start +
          (clip.duration - start - 1 / 24) *
            gsap.utils.clamp(0, 1, (playhead.progress - 0.28) / 0.62);
        if (Math.abs(clip.currentTime - target) > 1 / 48) clip.currentTime = target;
      }
      // The ship emerges through the last cloud bank around 8s in cruzeiros-scrub.mp4.
      function syncShip() {
        if (scene !== "cruzeiros") return;
        const reveal = ready ? ramp(decodedTime, 7.75, 8.05) : 0;
        const amount = Math.max(reveal, landing);
        root.style.setProperty("--at-sea", String(amount));
        if (shipVisible !== amount >= 0.5) {
          shipVisible = amount >= 0.5;
          setAtSea(shipVisible);
        }
      }
      function decoded() {
        decodedTime = clip.currentTime;
        if (clip.currentTime >= start - 1 / 24) {
          if (!ready) {
            ready = true;
            clip.style.opacity = "1";
            draw();
          } else {
            syncShip();
          }
        }
        seek();
      }

      function draw() {
        const p = playhead.progress;
        const zoom = ramp(p, 0, 0.42);
        root.style.setProperty("--intro-visibility", p < 0.14 ? "visible" : "hidden");
        root.style.setProperty("--arrival-visibility", p > 0.78 ? "visible" : "hidden");
        const activeStep = Math.round(p * (stops.length - 1));
        if (activeStep !== step) {
          step = activeStep;
          stops.forEach((stop, i) => {
            if (i === step) stop.setAttribute("aria-current", "step");
            else stop.removeAttribute("aria-current");
          });
        }
        root.style.setProperty("--travel", String(p));
        root.style.setProperty("--intro", String(1 - ramp(p, 0.01, 0.14)));
        root.style.setProperty("--sky", String(ramp(p, 0.22, 0.397)));
        root.style.setProperty("--wall", p >= 0.4 ? "hidden" : "visible");
        landing = ready ? ramp(p, 0.8, 0.94) : ramp(p, 0.68, 0.85);
        root.style.setProperty("--landing", String(landing));
        syncShip();
        root.style.setProperty("--title", String(ramp(p, 0.78, 0.91)));
        root.style.setProperty("--zoom", String(zoom));
        if (!requested && p > 0 && p < 0.94 && root.getBoundingClientRect().bottom > 0) {
          requested = true;
          clip.preload = "auto";
          clip.src = source;
          clip.load();
        }
        if (requested) seek();
      }

      // Project the window center from the source photograph into the cover crop.
      function frame() {
        const w = cabin.clientWidth,
          h = cabin.clientHeight;
        const mobile = window.matchMedia("(max-width:740px)").matches;
        const width = Math.max(w, (h * 1672) / 941);
        const height = (width * 941) / 1672;
        const x = width * 0.675 + (w - width) * (mobile ? 0.75 : 0.57);
        const y = height * 0.445 + (h - height) * (mobile && window.innerHeight > 540 ? 0 : 0.5);
        cabin.style.transformOrigin = x + "px " + y + "px";
        cabin.style.setProperty("--dx", w / 2 - x + "px");
        cabin.style.setProperty("--dy", stage.clientHeight / 2 - y + "px");
        cabin.style.setProperty(
          "--magnify",
          String(Math.max(w / (width * 0.34), stage.clientHeight / (height * 0.6)) - 1)
        );
      }

      root.dataset.motion = "on";
      frame();
      dock();
      const observer = new ResizeObserver(() => {
        frame();
        dock();
      });
      observer.observe(targetCard);
      observer.observe(explore);
      ScrollTrigger.create({
        trigger: explore,
        start: () => "top " + stage.clientHeight + "px",
        end: "top top",
        onUpdate: dock,
        onRefresh: dock,
      });
      observer.observe(cabin);
      clip.addEventListener("loadedmetadata", seek);
      clip.addEventListener("seeked", decoded);
      gsap.fromTo(
        playhead,
        { progress: 0 },
        {
          progress: 1,
          ease: "none",
          onUpdate: draw,
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: () => "+=" + (root.offsetHeight - stage.offsetHeight),
            onRefresh: (trigger) => {
              trigger.animation?.progress(trigger.progress);
              draw();
            },
            scrub: 0.16,
          },
        }
      );
      gsap.fromTo(
        steps,
        { "--steps": 0 },
        {
          "--steps": 1,
          ease: "none",
          scrollTrigger: {
            trigger: steps,
            start: "top 83%",
            end: "bottom 28%",
            scrub: 0.2,
          },
        }
      );
      draw();
      return () => {
        if (shipVisible) setAtSea(false);
        observer.disconnect();
        clip.removeEventListener("loadedmetadata", seek);
        clip.removeEventListener("seeked", decoded);
        clip.style.opacity = "0";
        if (requested) {
          clip.removeAttribute("src");
          clip.load();
        }
        delete targetCard.dataset.flying;
        targetCard.removeAttribute("style");
        explore.style.removeProperty("--details");
        stops.forEach((stop) => stop.removeAttribute("aria-current"));
        stage.inert = false;
        delete root.dataset.motion;
        root.removeAttribute("style");
        cabin.style.removeProperty("transform-origin");
      };
    });
    return () => motion.revert();
  }, [scene, source]);

  return { runway, stages, video, card, atSea };
}
