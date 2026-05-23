'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';

type Lead = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  status: string;
};

export default function LeadsPage() {
  const router = useRouter();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    fetch('/api/leads', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setLeads(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">Loading...</div>
    );
  }

  return (
    <motion.div className="min-h-screen bg-gray-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <nav className="bg-white shadow px-4 py-4">
        <Link href="/dashboard" className="text-blue-600 hover:underline">← Dashboard</Link>
      </nav>
      <main className="max-w-7xl mx-auto p-8">
        <motion.div className="flex justify-between items-center mb-6" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold">Leads</h1>
          <Link href="/leads/new" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Add Lead
          </Link>
        </motion.div>
        <motion.div className="bg-white rounded-lg shadow overflow-hidden" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="text-left p-4">Name</th>
                <th className="text-left p-4">Email</th>
                <th className="text-left p-4">Company</th>
                <th className="text-left p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-gray-500">
                    No leads yet. <Link href="/leads/new" className="text-blue-600">Add your first lead</Link>
                  </td>
                </tr>
              ) : (
                leads.map((lead, i) => (
                  <motion.tr key={lead.id} className="border-t" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
                    <td className="p-4">{lead.firstName} {lead.lastName}</td>
                    <td className="p-4">{lead.email}</td>
                    <td className="p-4">{lead.company}</td>
                    <td className="p-4">{lead.status}</td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </motion.div>
      </main>
    </motion.div>
  );
}
