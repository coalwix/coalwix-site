import type { Metadata, Viewport } from "next"
import { Yellowtail } from "next/font/google"
import { BoardNotice } from "@/components/board/notice"
import { ShareSheet } from "@/components/share/share-sheet"
import { ShareToast } from "@/components/share/share-toast"
import { CoalwixBar, CoalwixFooter } from "@/components/coalwix/chrome"
import { SiteHeader } from "@/components/site-header"
import { Splash } from "@/components/splash"
import { ThemeProvider } from "@/components/theme-provider"
import { holidayScript } from "@/lib/holidays"
import { GOOGLE_TAG, SITE } from "@/lib/site"
import { cn } from "@/lib/utils"
import "./globals.css"
import "./coalwix.css"

const script = Yellowtail({ subsets: ["latin"], weight: "400", variable: "--font-script" })

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "GTA VI PC port news | CoaLwiX", template: `%s | ${SITE.name}` },
  description: SITE.description,
}

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { color: "#0c0920" },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("dark font-sans antialiased", script.variable)}
    >
      <body className="flex min-h-dvh flex-col">
        {GOOGLE_TAG && (
          // biome-ignore lint/security/noDangerouslySetInnerHtml: our own constant
          <script dangerouslySetInnerHTML={{ __html: GOOGLE_TAG }} />
        )}
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: our own constants, before the first paint */}
        <script dangerouslySetInnerHTML={{ __html: holidayScript() }} />
        <Splash />
        <ThemeProvider forcedTheme="dark">
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
          >
            Skip to content
          </a>
          <CoalwixBar />
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <CoalwixFooter />
          <BoardNotice />
          <ShareToast />
          <ShareSheet url={SITE.url} />
        </ThemeProvider>
      </body>
    </html>
  )
}
