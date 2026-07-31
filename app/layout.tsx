import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "医药咨询AI中台",
  description: "面向内部政策专家和顾问的医药咨询AI中台与智能业务助手。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
