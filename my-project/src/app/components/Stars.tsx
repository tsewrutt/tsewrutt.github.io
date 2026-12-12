"use client";
import { useEffect, useRef } from "react";

export default function Stars() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stars = Array.from({length:290}, () => ({
      x: Math.random(), y: Math.random(), r: .4 + .8*Math.random(),
      direction: 2*Math.random()*Math.PI, speed: 3+8*Math.random(), phase: 2*Math.random()*Math.PI
    }));
    let frame = 0, last = 0, mouseX = -500, mouseY = -500;
    function draw(time:number) {
      if (!ctx) return;
      const active = !reduced.matches && !document.hidden;
      if (active) frame = requestAnimationFrame(draw);
      if (active && time-last < 32) return;
      const dt = active ? Math.min((time-last)/1000,.08) : 0;
      last = time;
      const {width,height} = canvas;
      if (!width || !height) return;
      ctx.clearRect(0,0,width,height);
      ctx.fillStyle = "#c7efff";
      const count = Math.min(stars.length, Math.ceil(width/6));
      for (let i=0;i<count;i++) {
        const s = stars[i];
        s.phase += dt*s.speed/10;
        const angle = s.direction + .35*Math.sin(s.phase);
        s.x = (1+s.x+dt*Math.cos(angle)*s.speed/width)%1;
        s.y = (1+s.y+dt*Math.sin(angle)*s.speed/height)%1;
        const x = s.x*width, y = s.y*height;
        const glow = Math.max(0,1-Math.hypot(mouseX-x,mouseY-y)/150);
        ctx.globalAlpha = s.r*(.32+.09*Math.sin(s.phase))+.55*glow;
        ctx.beginPath();
        ctx.arc(x,y,s.r+glow,0,2*Math.PI);
        ctx.fill();
      }
    }
    function restart() { cancelAnimationFrame(frame); last=0; draw(performance.now()); }
    function resize() { canvas.width=innerWidth; canvas.height=innerHeight; restart(); }
    function move(e:PointerEvent) { mouseX=e.clientX; mouseY=e.clientY; if(reduced.matches) restart(); }
    function leave() { mouseX=mouseY=-500; if(reduced.matches) restart(); }
    resize();
    reduced.addEventListener("change",restart);
    document.addEventListener("visibilitychange",restart);
    window.addEventListener("resize",resize);
    window.addEventListener("pointermove",move);
    document.addEventListener("pointerleave",leave);
    return () => {
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change",restart);
      document.removeEventListener("visibilitychange",restart);
      window.removeEventListener("resize",resize);
      window.removeEventListener("pointermove",move);
      document.removeEventListener("pointerleave",leave);
    };
  },[]);
  return <canvas ref={ref} className="stars" aria-hidden="true"/>;
}
