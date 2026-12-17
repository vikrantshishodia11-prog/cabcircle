'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const DEMO_EMAIL = 'admin@sahyatri.demo';
const DEMO_PASSWORD = 'sahyatri123';

export function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (window.localStorage.getItem('sahyatri-admin-session') === 'active') {
      router.replace('/dashboard');
    }
  }, [router]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (email.trim().toLowerCase() !== DEMO_EMAIL || password !== DEMO_PASSWORD) {
      setError('Email or password does not match the demo account.');
      return;
    }

    window.localStorage.setItem('sahyatri-admin-session', 'active');
    router.replace('/dashboard');
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#F5F6F8] px-4 py-8">
      <div className="w-full max-w-[420px]">
        <Link href="/discover" className="mb-6 inline-flex items-center gap-2 text-sm font-extrabold text-[#0D1F3C]">
          <span className="h-2.5 w-2.5 rounded-full bg-[#C89D54]" /> SahYatri
        </Link>
        <section className="rounded-3xl border border-[#E6E9EF] bg-white p-5 shadow-sm sm:p-7">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9A722E]">Operations</p>
          <h1 className="mt-2 text-xl font-extrabold text-[#0D1F3C]">Admin sign in</h1>
          <p className="mt-1 text-sm leading-5 text-[#68758A]">Sign in to view the SahYatri operations dashboard.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="text-xs font-semibold text-[#40506A]">Email</label>
              <input id="admin-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 w-full rounded-xl border border-[#DCE0E8] bg-[#F8FAFC] px-3 py-3 text-sm outline-none focus:border-[#0D1F3C]" required />
            </div>
            <div>
              <label htmlFor="admin-password" className="text-xs font-semibold text-[#40506A]">Password</label>
              <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5 w-full rounded-xl border border-[#DCE0E8] bg-[#F8FAFC] px-3 py-3 text-sm outline-none focus:border-[#0D1F3C]" required />
            </div>
            {error && <p role="alert" className="text-xs font-semibold text-red-600">{error}</p>}
            <button type="submit" className="w-full rounded-xl bg-[#0D1F3C] px-4 py-3 text-sm font-bold text-white hover:bg-[#162E54]">Sign in</button>
          </form>

          <div className="mt-5 rounded-xl border border-[#E6E9EF] bg-[#F8FAFC] p-3">
            <p className="text-[11px] font-bold text-[#40506A]">Demo account</p>
            <p className="mt-1 break-all text-xs text-[#68758A]">{DEMO_EMAIL}</p>
            <p className="mt-0.5 text-xs text-[#68758A]">Password: {DEMO_PASSWORD}</p>
          </div>
          <p className="mt-4 text-[10px] leading-4 text-[#8A94A6]">Preview sign-in for sample dashboard data. Connect this screen to the backend admin role before production use.</p>
        </section>
      </div>
    </div>
  );
}
