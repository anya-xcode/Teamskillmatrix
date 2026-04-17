import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SkillMatrix — Team Skill Visualizer",
  description: "Interactive graph visualization of team skills, proficiency levels, and skill gaps. Built with Next.js and React Flow.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
