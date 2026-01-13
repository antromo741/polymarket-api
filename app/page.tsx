// app/page.tsx

import { MarketBrowser } from './components/MarketBrowser';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50">
      <MarketBrowser />
    </main>
  );
}