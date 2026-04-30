import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Monibot — AI Department Dashboard",
  description: "Monitor your AI team at a glance",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
