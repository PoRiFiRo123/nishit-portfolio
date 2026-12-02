import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import Motion from '../components/Motion';
import Nav from '../components/Nav';
import Hud from '../components/Hud';

const saira = localFont({ src: './fonts/saira.woff2', variable: '--f-saira', weight: '100 900', display: 'swap', declarations: [{ prop: 'font-stretch', value: '50% 125%' }] });
const mono = localFont({ src: './fonts/jbmono.woff2', variable: '--f-mono', weight: '100 800', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('https://nishitrk.tech'),
  title: { default: 'Nishit Kirani: software developer in Bengaluru', template: '%s · Nishit Kirani' },
  description: 'Apps, AI projects and home-lab hardware by Nishit Raghunandan Kirani, each with real screens and public code. Ride along.',
  openGraph: { type: 'website', title: 'Nishit Kirani: software developer in Bengaluru', description: 'Apps, AI projects and home-lab hardware, each with real screens and public code.', images: ['/og.jpg'] },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/favicon.svg' },
};
export const viewport: Viewport = { themeColor: '#07090b', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${saira.variable} ${mono.variable}`} data-theme="night" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: `try{var m=localStorage.getItem('nrk-theme')||'night';var t=m==='auto'?(matchMedia('(prefers-color-scheme: light)').matches?'day':'night'):m;document.documentElement.dataset.theme=t;document.documentElement.dataset.themeMode=m;var md={urban:'#3ea6ff',rain:'#2fd0c0',tour:'#8be36b',rally:'#ff8a1f'}[localStorage.getItem('nrk-mode')||'urban'];if(md)document.documentElement.style.setProperty('--mode',md)}catch(e){}` }} /></head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Nav />
        <Motion />
        <main id="main">{children}</main>
        <Hud />
      </body>
    </html>
  );
}
