import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";
import PortfolioChatbot from "@/components/PortfolioChatbot";
import { SITE_URL } from "@/lib/site";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  title: "Sohaib Younas | Frontend Developer",
  description:
    "Frontend Developer with 3+ years of experience building fast, accessible web applications with React.js, Next.js, TypeScript and Tailwind CSS. Based in Pakistan.",
  keywords: [
    "Sohaib Younas",
    "Frontend Developer",
    "UI Engineer",
    "React Developer",
    "Next.js Developer",
    "JavaScript",
    "TypeScript",
    "Tailwind CSS",
    "Framer Motion",
    "Redux Toolkit",
    "React Query",
    "Pakistan",
    "Web Developer",
  ],
  authors: [{ name: "Sohaib Younas" }],
  creator: "Sohaib Younas",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Sohaib Younas",
    title: "Sohaib Younas — Frontend Developer | React, Next.js & TypeScript",
    description:
      "Frontend Developer with 3+ years of experience building modern, responsive interfaces with React.js, Next.js, TypeScript and Tailwind CSS.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sohaib Younas — Frontend Developer",
    description:
      "Frontend Developer with 3+ years of experience building modern, responsive interfaces with React.js, Next.js, TypeScript and Tailwind CSS.",
    creator: "@sohaib_younas",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      // Font variables live on <html> so Tailwind's :root theme vars can resolve them
      className={`${display.variable} ${body.variable} ${mono.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: "Sohaib Younas",
              jobTitle: "Frontend Developer",
              url: SITE_URL,
              sameAs: [
                "https://github.com/sohaibyounas",
                "https://www.linkedin.com/in/sohaibyounas/",
              ],
              knowsAbout: [
                "React.js",
                "Next.js",
                "JavaScript",
                "TypeScript",
                "Tailwind CSS",
                "Framer Motion",
                "Redux Toolkit",
                "React Query",
                "REST APIs",
                "Responsive Design",
              ],
              address: {
                "@type": "PostalAddress",
                addressCountry: "PK",
              },
            }),
          }}
        />
      </head>
      <body suppressHydrationWarning className="font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange={false}
        >
          <div className="grain-overlay" aria-hidden="true" />
          {children}

          {/* Floating AI Chatbot — renders on every page */}
          <PortfolioChatbot />
        </ThemeProvider>
      </body>
    </html>
  );
}
