"use client";
import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import projects, { Project, Topic, topics } from "@/data/projects";
import ProjectModal from "../ProjectModal";

const featuredIds = [4, 2, 5];

function dateKey(project: Project) {
  if (project.date === "Ongoing") return "9999-12";
  return project.date.replace(/^\d{4}-(\d{4})$/, "$1");
}

export default function Gallery({featured = false}) {
  const [current, select] = useState<Project | null>(null);
  const [topic, filter] = useState<Topic | "All">("All");
  const [sort, setSort] = useState("newest");
  const visible = featured ? featuredIds.map(id => projects.find(p=>p.id===id)!) :
    projects.filter(p=>topic==="All" || p.topics.includes(topic))
      .sort((a,b)=>{
        if (sort==="name") return a.title.localeCompare(b.title);
        if (sort==="reverse") return b.title.localeCompare(a.title);
        return dateKey(a).localeCompare(dateKey(b)) * (sort==="newest" ? -1 : 1);
      });

  return <>
    {!featured && <div className="controls">
      <div role="group" aria-label="Filter by topic" className="topics">
        {(["All", ...topics] as const).map(t=>
          <button key={t} aria-pressed={topic===t} onClick={()=>filter(t)}>{t}</button>)}
      </div>
      <span className="sr-only" aria-live="polite">{visible.length} projects</span>
      <select aria-label="Sort projects" value={sort} onChange={e=>setSort(e.target.value)}>
        <option value="newest">Newest first</option>
        <option value="oldest">Oldest first</option>
        <option value="name">Name A–Z</option>
        <option value="reverse">Name Z–A</option>
      </select>
    </div>}
    <div className="cards">
      {visible.map(p=>
        <button key={p.id} className="project" onClick={()=>select(p)} aria-haspopup="dialog">
          <span className="cover"><Image src={p.img[0]} fill alt=""/></span>
          <span className="details">
            <strong>{p.title}<ArrowUpRight size={21}/></strong>
            <span>{p.summary}</span>
          </span>
        </button>
      )}
    </div>
    {current && <ProjectModal project={current} onClose={()=>select(null)}/>}
  </>;
}
