import {
  RuntimeBrandingShell,
  RuntimeBrandingShellFallback,
} from "@/components/layout/runtime-branding-shell";
import { getRuntimeSiteBranding } from "@/lib/runtime-site";
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Suspense } from "react";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const branding = await getRuntimeSiteBranding();

  return {
    metadataBase: new URL(branding.appUrl),
    title: {
      default: branding.appName,
      template: `%s | ${branding.appShortName || branding.appName}`,
    },
    description: branding.appDescription,
  };
}

const geistSans = Geist({
  variable: "--font-geist-sans",
  display: "swap",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${geistSans.className} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Suspense fallback={<RuntimeBrandingShellFallback>{children}</RuntimeBrandingShellFallback>}>
            <RuntimeBrandingShell>{children}</RuntimeBrandingShell>
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}
