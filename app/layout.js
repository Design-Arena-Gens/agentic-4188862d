import './globals.css';

export const metadata = {
  title: 'LinkedIn QA Jobs Scraper',
  description: 'Find the latest LinkedIn QA jobs'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', background: '#0b1020', color: '#e6e9f0' }}>
        {children}
      </body>
    </html>
  );
}
