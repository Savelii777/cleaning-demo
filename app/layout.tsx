import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import Preloader from '@/components/Preloader';

export const metadata: Metadata = {
  title: 'CleanPro - Подписочный сервис уборки',
  description: 'Вы живёте — мы заботимся. Профессиональная уборка по подписке с моделью 3 Regular + 1 Deep визит в месяц',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <head>
        <link rel="preload" href="/video/hero-cleaning.mp4" as="video" type="video/mp4" />
      </head>
      <body className="antialiased">
        <Preloader />
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
