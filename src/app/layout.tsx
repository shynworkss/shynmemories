import type { Metadata } from "next";
import { Alex_Brush, Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";

const alexBrush = Alex_Brush({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-alex-brush",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "SHYN Memories | Your story, beautifully remembered",
    template: "%s | SHYN Memories",
  },
  description:
    "Bespoke illustrated wedding invitations and private digital memory albums crafted by SHYN Creative Agency, Bengaluru.",
  icons: {
    icon: "/brand/shyn-monogram.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${alexBrush.variable} ${cormorant.variable} ${dmSans.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased selection:bg-[#682536] selection:text-[#FFF9F2]">
        {children}
      </body>
    </html>
  );
}
