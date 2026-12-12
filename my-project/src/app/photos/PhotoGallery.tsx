"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight, Expand, GalleryHorizontal, LayoutGrid, MapPin, Pause, Play, X } from "lucide-react";

type Photo = { src: string; thumb: string; title: string; location?: string; ratio: number };
const number = (n: number) => String(n).padStart(2, "0");

function PhotoLocation({location}: Pick<Photo,"location">) {
  return location ? <small className="photoLocation"><MapPin aria-hidden="true"/>{location}</small> : null;
}

export default function PhotoGallery({photos}: {photos: Photo[]}) {
  const viewer = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const start = useRef<number | null>(null);
  const moved = useRef(false);
  const [drag, setDrag] = useState(0);
  const [index, select] = useState(0);
  const [grid, setGrid] = useState(false);
  const [playing, play] = useState(false);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(false);
  const count = photos.length;
  const photo = photos[index];

  function choose(i: number) {
    play(false);
    setZoom(false);
    select((i + count) % count);
  }

  function enlarge(i: number) {
    choose(i);
    setOpen(true);
    viewer.current?.showModal();
  }

  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if ((grid && !open) || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        play(false);
        setZoom(false);
        select(i => (i + (e.key === "ArrowLeft" ? -1 : 1) + count) % count);
      }
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [count, grid, open]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => select(i => (i + 1) % count), 4300);
    return () => clearInterval(timer);
  }, [playing, count]);

  useEffect(() => {
    const row = strip.current;
    const item = row?.children[index] as HTMLElement;
    if (row && item) row.scrollTo({left: item.offsetLeft - (row.clientWidth - item.offsetWidth) / 2});
  }, [index, grid]);

  const swipe = {
    onPointerDown(e: PointerEvent<HTMLDivElement>) {
      if (!e.isPrimary || e.button !== 0) return;
      start.current = e.clientX;
      moved.current = false;
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      play(false);
    },
    onPointerMove(e: PointerEvent<HTMLDivElement>) {
      if (start.current === null || !e.isPrimary || zoom) return;
      const dx = e.clientX - start.current;
      if (Math.abs(dx) > 7) moved.current = true;
      if (moved.current) setDrag(dx);
    },
    onPointerUp(e: PointerEvent<HTMLDivElement>) {
      if (start.current === null || !e.isPrimary) return;
      const dx = e.clientX - start.current;
      if (!zoom && Math.abs(dx) > 40) {
        moved.current = true;
        choose(index - Math.sign(dx));
      }
      start.current = null;
      setDrag(0);
    },
    onPointerCancel() { start.current = null; setDrag(0); },
    onClickCapture(e: React.MouseEvent) {
      if (moved.current && e.detail) e.stopPropagation();
      moved.current = false;
    }
  };

  const caption = <div className="frameInfo">
    <button aria-label="Previous photo" onClick={() => choose(index - 1)}><ArrowLeft/></button>
    <div aria-live={playing ? "off" : "polite"} key={photo.src}>
      <span>{number(index + 1)} <b>/ {number(count)}</b></span>
      <p>{photo.title}</p>
      <PhotoLocation location={photo.location}/>
    </div>
    <button aria-label="Next photo" onClick={() => choose(index + 1)}><ArrowRight/></button>
  </div>;

  return <section className="photography">
    <div className="wrap photoHead">
      <h1>Photos</h1>
      <p>i took every photo in this collection.</p>
      <div className="photoTools">
        {!grid && <button aria-label={playing ? "Pause slideshow" : "Play slideshow"}
          onClick={() => play(!playing)}>{playing ? <Pause/> : <Play/>}</button>}
        <div>
          <button aria-pressed={!grid} aria-label="Carousel" onClick={() => setGrid(false)}><GalleryHorizontal/>Reel</button>
          <button aria-pressed={grid} aria-label="Grid" onClick={() => { play(false); setGrid(true); }}><LayoutGrid/>Grid</button>
        </div>
      </div>
    </div>
    {grid ? <div className="wrap photoGrid">
      {photos.map((p,i) => <button key={p.src} onClick={() => enlarge(i)} aria-haspopup="dialog"
        style={{animationDelay: i * 28 + "ms"}}>
        <Image src={p.thumb} alt={p.title} width={600} height={Math.round(600/p.ratio)}/>
        <span>{p.title}<PhotoLocation location={p.location}/></span>
      </button>)}
    </div> : <>
      <div className="stage" {...swipe} style={{"--ratio": photo.ratio, "--drag": drag * .55 + "px"} as CSSProperties}>
        <div className="wash" key={photo.src} style={{backgroundImage:"url("+photo.thumb+")"}}/>
        {photos.map((p,i) => {
          // Shortest signed distance around the loop.
          const half = Math.floor(count / 2);
          const d = (i - index + count + half) % count - half;
          if (Math.abs(d) > 3) return null;
          return <button key={p.src} className="frame" tabIndex={d ? -1 : 0}
            aria-label={d ? "Show " + p.title : "Expand photo"}
            onClick={() => d ? choose(i) : enlarge(i)}
            style={{"--side":Math.sign(d), "--depth":Math.abs(d), zIndex:5-Math.abs(d),
              visibility:Math.abs(d)>2 ? "hidden" : "visible",
              transitionDuration:drag ? "0s" : undefined} as CSSProperties}>
            <Image draggable={false} fill src={d ? p.thumb : p.src} alt={p.title} priority={!d}/>
            {!d && <Expand/>}
          </button>
        })}
      </div>
      {caption}
      <div className="wrap film" ref={strip}>
        {photos.map((p,i) => <button key={p.src} aria-current={index===i} onClick={() => choose(i)}>
          <Image fill src={p.thumb} alt={p.title}/>
        </button>)}
      </div>
    </>}
    <dialog ref={viewer} aria-label="Photo viewer" className="lightbox"
      onClose={() => { setOpen(false); setZoom(false); }}>
      <button className="dismiss" aria-label="Close photo" onClick={() => viewer.current?.close()}><X/></button>
      {open && <div className="zoomArea" {...swipe}>
        <button key={photo.src} aria-label={zoom ? "Zoom out" : "Zoom in"}
          className={zoom ? "zoomed" : ""}
          onClick={e => {
            const box = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.transformOrigin = e.detail ?
              (e.clientX-box.left)+"px "+(e.clientY-box.top)+"px" : "center";
            setZoom(!zoom);
          }}>
          <Image src={photo.src} alt={photo.title} width={2400} height={Math.round(2400/photo.ratio)} draggable={false}/>
        </button>
      </div>}
      {caption}
    </dialog>
  </section>;
}
