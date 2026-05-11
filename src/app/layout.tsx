import type { Metadata } from "next";
import "./globals.css";

// SEO metadata — update description and keywords to match your brand voice
export const metadata: Metadata = {
  title: "Twanny Trainz | Training & Nutrition Plans by Antoine",
  description:
    "Level up your fitness with training and nutrition plans built by a competitive sprinter. Real plans, real results.",
  keywords: ["fitness", "training", "nutrition", "sprinting", "core workout", "diet plan"],
  // When you have a real domain, add: metadataBase: new URL('https://twannytrainz.com')
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
