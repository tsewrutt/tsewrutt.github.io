"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import type { Project } from "@/data/projects";

export default function ProjectModal({project,onClose}:{project:Project;onClose:()=>void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, show] = useState(0);
  const count = project.img.length;
  useEffect(()=>{
    const el = dialog.current!;
    el.showModal();
    return ()=>el.close();
  },[]);
  return <dialog ref={dialog} aria-labelledby="title" onCancel={onClose}
    onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
    <article>
      <div className="modalTitle"><h2 id="title">{project.title}</h2>
        <button onClick={onClose} aria-label="Close"><X/></button>
      </div>
      <div className="shot">
        <Image src={project.img[index]} fill alt={project.title+" screenshot "+(index+1)}/>
        {count>1 && <>
          <button aria-label="Previous image" onClick={()=>show((index+count-1)%count)}><ChevronLeft/></button>
          <button aria-label="Next image" onClick={()=>show((index+1)%count)}><ChevronRight/></button>
        </>}
      </div>
      <small>{project.date} · {project.skill}</small>
      {project.desc.split("🔗")[0].trim().split("\n\n").map((part,i)=>
        <p key={i}>{part.split("**").map((s,j)=>j%2?<strong key={j}>{s}</strong>:s)}</p>)}
      {project.link && <a href={project.link}>Visit project</a>}
    </article>
  </dialog>
}