'use client';

import dynamic from 'next/dynamic';

const StreamMonitorApp = dynamic(() => import('@/components/StreamMonitorApp'), {
  ssr: false,
  loading: () => (
    <div style={{
      width: '100vw',
      height: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#1a1a2e',
      color: 'white',
      fontSize: '18px'
    }}>
      Loading Stream Monitor...
    </div>
  ),
});

export default function Home() {
  return <StreamMonitorApp />;
}
