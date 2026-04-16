import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Canal de Denúncias',
    template: '%s | Canal de Denúncias',
  },
  description:
    'Canal seguro e confidencial para submissão de denúncias. Garante o anonimato e protege os denunciantes.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt" className="h-full">
      <body className="bg-gray-50 text-gray-900 antialiased min-h-full flex flex-col font-sans">
        {children}
      </body>
    </html>
  );
}
