import type { Metadata } from "next";
import { WelcomeLoader } from "@/components/ui/WelcomeLoader";
import { LanguageProvider } from "@/i18n/LanguageProvider";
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
        <LanguageProvider>
          {children}
          <WelcomeLoader />
        </LanguageProvider>
      </body>
    </html>
  );
}
