import type { Metadata } from "next";
import localFont from "next/font/local";
import { Footer } from "@/components/layout/footer";
import { Providers } from "./providers";
import "./globals.css";

const airbnbCereal = localFont({
  src: [
    { path: "../public/fonts/AirbnbCereal_W_Lt.otf", weight: "300" },
    { path: "../public/fonts/AirbnbCereal_W_Bk.otf", weight: "400" },
    { path: "../public/fonts/AirbnbCereal_W_Md.otf", weight: "500" },
    { path: "../public/fonts/AirbnbCereal_W_Bd.otf", weight: "700" },
    { path: "../public/fonts/AirbnbCereal_W_XBd.otf", weight: "800" },
    { path: "../public/fonts/AirbnbCereal_W_Blk.otf", weight: "900" },
  ],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Job Fit Analyzer",
  description:
    "AI-powered resume analysis: compare your CV against any job description, verify skills, and get a personalized learning roadmap.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={airbnbCereal.variable}>
        <main>
          <Providers>{children}</Providers>
        </main>
        <Footer />
      </body>
    </html>
  );
}
