import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "CUBE — Employee Monitoring & Attendance",
    template: "%s | CUBE",
  },
  description: "Aplikasi Presensi & Pelaporan Tugas Pegawai Mobile-First",
  manifest: "/manifest.json",
  icons: {
    icon: "/cube-icon.png",
    apple: "/cube-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const themeInitScript = `
  (function() {
    try {
      var stored = localStorage.getItem('cube-theme');
      var meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) {
        meta.content = (stored === 'dark' || stored === 'light') ? stored : 'light dark';
      }
    } catch (e) {}
  })();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`h-full antialiased ${hankenGrotesk.variable} ${jetBrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-canvas text-ink font-sans selection:bg-accent/15 selection:text-ink transition-colors duration-150">
        {children}
      </body>
    </html>
  );
}
