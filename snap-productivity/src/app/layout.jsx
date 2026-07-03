import "./globals.css";

export const metadata = {
  title: "SNAP — Smart Navigation & Productivity",
  description:
    "Platform AI terintegrasi untuk produktivitas akademik dan kesehatan finansial mahasiswa. Kelola belajar dan keuanganmu dalam satu dashboard cerdas.",
  keywords: [
    "produktivitas mahasiswa",
    "manajemen keuangan",
    "AI belajar",
    "flashcard",
    "roadmap belajar",
  ],
  openGraph: {
    title: "SNAP — Smart Navigation & Productivity",
    description:
      "Platform AI untuk produktivitas akademik dan finansial mahasiswa",
    type: "website",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#05050d",
};

import GlobalNotification from "@/components/shared/GlobalNotification";
import GlobalReminders from "@/components/shared/GlobalReminders";
import GlobalFocusWidget from "@/components/shared/GlobalFocusWidget";

export default function RootLayout({ children }) {
  return (
    <html lang="id" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body suppressHydrationWarning>
        <GlobalReminders />
        {children}
        <GlobalFocusWidget />
        <GlobalNotification />
      </body>
    </html>
  );
}
