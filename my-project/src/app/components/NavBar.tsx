"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

export default function NavBar() {
  const path = usePathname();
  return <header id="top">
    <div className="wrap bar">
      <Link href="/" className="brand" aria-label="Toushal Sewruttun home">TS<span>.</span></Link>
      <nav>
        <Link aria-current={path === "/" ? "page" : undefined} href="/">Home</Link>
        <Link aria-current={path.startsWith("/projects") ? "page" : undefined} href="/projects/">Projects</Link>
        <Link aria-current={path.startsWith("/photos") ? "page" : undefined} href="/photos/">Photos</Link>
        <a className="contact" href="mailto:toushal6@gmail.com">Contact <ArrowUpRight size={16}/></a>
      </nav>
    </div>
  </header>
}