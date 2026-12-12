import { ArrowRight, Camera, Download, Github, Linkedin, Mail } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import Gallery from "./components/Gallery";

export default function Home() {
  return <>
    <section className="hero">
      <div className="sky">
        <Image src="/pictures/banner.jpeg" alt="Northern lights reflected in the lake" fill priority/>
        <a href="/pictures/banner.jpeg" target="_blank" rel="noopener" className="credit"
          aria-label="View full northern lights photo by Toushal Sewruttun">
          <Camera size={16}/> <span>Photo by me</span>
        </a>
      </div>
      <div className="intro wrap">
        <Image className="portrait" src="/pictures/profile.jpeg" width={140} height={140}
          priority alt="Toushal silhouetted against the night sky"/>
        <h1>Toushal Sewruttun</h1>
        <div className="role"><span>Software Developer</span></div>
        <p>Welcome to my little corner of the internet. I build web apps and mixed reality tools, and I study how people interact with robots.</p>
        <div className="social">
          <a href="https://github.com/tsewrutt" aria-label="GitHub"><Github/></a>
          <a href="https://www.linkedin.com/in/tsewrutt" aria-label="LinkedIn"><Linkedin/></a>
          <a href="mailto:toushal6@gmail.com" aria-label="Email"><Mail/></a>
          <span aria-hidden="true"/>
          <a className="resume" href="/personal/Toushal_Sewruttun_Resume.pdf" download>
            <Download size={17}/> Resume
          </a>
        </div>
      </div>
    </section>
    <section className="wrap featured">
      <div className="sectionTitle">
        <h2>Featured projects</h2>
        <Link href="/projects/">All projects <ArrowRight size={18}/></Link>
      </div>
      <Gallery featured/>
    </section>
  </>
}