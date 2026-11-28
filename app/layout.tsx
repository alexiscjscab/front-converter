import type { Metadata } from "next";
import { WelcomeLoader } from "@/components/ui/WelcomeLoader";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "Utilia — herramientas digitales para tus archivos",
  description:
    "Herramientas sencillas para trabajar con tus archivos digitales.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>
        {children}
        <WelcomeLoader />
      </body>
    </html>
  );
}
