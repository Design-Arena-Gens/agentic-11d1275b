import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  display: "swap"
});

export const metadata: Metadata = {
  title: "Coffee Harmony",
  description:
    "Мобильное приложение, которое подбирает идеальную музыку под ваш кофе с помощью искусственного интеллекта."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className={dmSans.className}>{children}</body>
    </html>
  );
}
