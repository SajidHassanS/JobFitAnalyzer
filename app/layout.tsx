import type { Metadata } from "next";
import localFont from "next/font/local";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import "./globals.css";

const airbnbCereal = localFont({
  src: [
    { path: "../public/fonts/AirbnbCereal_W_Lt.otf",  weight: "300" },
    { path: "../public/fonts/AirbnbCereal_W_Bk.otf",  weight: "400" },
    { path: "../public/fonts/AirbnbCereal_W_Md.otf",  weight: "500" },
    { path: "../public/fonts/AirbnbCereal_W_Bd.otf",  weight: "700" },
    { path: "../public/fonts/AirbnbCereal_W_XBd.otf", weight: "800" },
    { path: "../public/fonts/AirbnbCereal_W_Blk.otf", weight: "900" },
  ],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Job Fit Analyzer",
  description: "Compare your CV against any job description to see how well you match.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={airbnbCereal.variable}>
        <Navbar />
        <main className="pt-[80px]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
