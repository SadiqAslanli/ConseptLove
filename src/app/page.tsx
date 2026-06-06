'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import FloatingHearts from './components/FloatingHearts';

export default function Home() {
  const [name, setName] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const nameParam = params.get('ad') || params.get('name') || '';
      setName(nameParam);
    }
  }, []);

  return (
    <div className="home-container">
      <FloatingHearts multicolor={true} />

      <div className="main-card">
        <h1>Admin panelə daxil ol</h1>
        <Link href="/admin" className="admin-link">
          Admin panelə daxil ol
        </Link>
      </div>
    </div>
  );
}
