import type { Metadata } from "next";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";

export const metadata: Metadata = {
  title: "Decoraciones Kawaii - Regalos y Decoración de Eventos",
  description: "Tienda en línea de regalos personalizados y servicios de decoración para eventos en Pisco.",
};

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}
