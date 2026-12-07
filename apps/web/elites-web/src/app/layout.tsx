import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ELITES | The tech academy built on real mentorship",
  description:
    "ELITES is a tech academy where learners grow from E to S rank with mentor-led tracks, practical projects, and an AI mentor that keeps you moving.",
  applicationName: "ELITES",
  icons: { icon: "/assets/elites-logo.jpeg" },
  openGraph: {
    title: "ELITES | The tech academy built on real mentorship",
    description:
      "A tech academy for serious learners. Mentor-led tracks, real projects, and a clear path from beginner to S-rank.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
