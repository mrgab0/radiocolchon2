import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'RadioColchón - Reproductor de Descanso & Ondas Binaurales',
  description:
    'Reproductor multicanal de sonido ambiental para descanso, sueño profundo y concentración, con ondas binaurales y fondo visualizador interactivo.',
  keywords: [
    'A Soft Murmur',
    'lluvia para dormir',
    'ondas binaurales',
    'sonidos relajantes',
    'ruido blanco',
    'ruido marrón',
    'visualizador ambiental',
    'meditación',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="dark">
      <body className="min-h-screen antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
        {children}
      </body>
    </html>
  );
}
