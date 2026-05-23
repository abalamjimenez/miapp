'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string; role: string } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const u = localStorage.getItem('user');
    if (!token || !u) {
      router.push('/login');
      return;
    }
    setUser(JSON.parse(u));
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  if (!user) return <motion.div className="min-h-screen flex items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Loading...</motion.div>;

  return (
    <motion.div className="min-h-screen bg-gray-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <nav className="bg-white shadow">
        <motion.div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center" initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
          <h1 className="text-xl font-bold">CRM Dashboard</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">{user.name}</span>
            <button onClick={handleLogout} className="text-red-600 hover:underline">
              Logout
            </button>
          </div>
        </motion.div>
      </nav>
      <main className="max-w-7xl mx-auto p-8">
        <motion.h2 className="text-2xl font-semibold mb-6" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>Welcome, {user.name}!</motion.h2>
        <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.08 } }, hidden: {} }}>
          <motion.div variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}>
            <Link href="/leads" className="block bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
              <h3 className="text-lg font-medium">Leads</h3>
              <p className="text-gray-500 mt-2">Manage your leads</p>
            </Link>
          </motion.div>
          <motion.div variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}>
            <Link href="/contacts" className="block bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
              <h3 className="text-lg font-medium">Contacts</h3>
              <p className="text-gray-500 mt-2">Manage contacts</p>
            </Link>
          </motion.div>
          <motion.div variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}>
            <Link href="/deals" className="block bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
              <h3 className="text-lg font-medium">Deals</h3>
              <p className="text-gray-500 mt-2">Track deals</p>
            </Link>
          </motion.div>
        </motion.div>
      </main>
    </motion.div>
  );
}
