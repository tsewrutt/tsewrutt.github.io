import Stars from "./components/Stars";
import localFont from "next/font/local";
import "./globals.css";
import NavBar from "./components/NavBar";

const manrope = localFont({ src: "./manrope.woff2", weight: "200 800" });
export const metadata = {
  title: "Toushal Sewruttun | Software Developer",
  description: "Explore Toushal Sewruttun’s work in web development, mixed reality and robotics.",
  icons: "/pictures/favicon.png",
};

export default function RootLayout({children}: { children: React.ReactNode }) {
  return <html lang="en" className="dark">
    <body className={manrope.className}>
      <Stars />
      <NavBar />
      <main>{children}</main>
      <footer className="wrap">© Toushal Sewruttun <a href="#top">Back to top ↑</a></footer>
    </body>
  </html>
}