'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useCart } from '@/context/CartContext';

function ReturnContent() {
  const router = useRouter();
  const params = useSearchParams();
  const ref = params.get('ref');
  const { clearCart } = useCart();
  const [message, setMessage] = useState('Confirming your payment, please wait...');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!ref) {
      setFailed(true);
      setMessage('Missing payment reference.');
      return;
    }
    let cancelled = false;

    const check = async (attempt: number) => {
      try {
        const res = await fetch('/api/nomod/confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ref }),
        });
        const json = await res.json();
        if (cancelled) return;
        if (json.success && json.paid) {
          clearCart();
          router.replace('/booking/success');
          return;
        }
        if (json.success && !json.paid && json.status && json.status !== 'created') {
          setFailed(true);
          setMessage('Your payment was not completed. You have not been charged.');
          return;
        }
        if (attempt < 5) {
          setTimeout(() => check(attempt + 1), 2500);
          return;
        }
        setFailed(true);
        setMessage(
          json.error ||
            'We could not confirm your payment yet. If money was taken, please contact us and we will confirm your booking.'
        );
      } catch {
        if (cancelled) return;
        if (attempt < 5) setTimeout(() => check(attempt + 1), 2500);
        else {
          setFailed(true);
          setMessage('Network error while confirming your payment. Please contact us if money was taken.');
        }
      }
    };

    check(1);
    return () => {
      cancelled = true;
    };
  }, [ref, router, clearCart]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header color="bg-[#181E4B]" />
      <main className="max-w-xl mx-auto px-4 pt-40 pb-20 text-center">
        <div className="bg-white rounded-xl shadow-sm p-10 border border-gray-100">
          {!failed && (
            <div className="mx-auto mb-6 h-10 w-10 rounded-full border-4 border-gray-200 border-t-[#F85E46] animate-spin" />
          )}
          <p className="text-gray-800 font-medium">{message}</p>
          {failed && (
            <div className="mt-6 flex flex-col gap-2 items-center">
              <Link href="/cart" className="text-[#F85E46] font-bold hover:underline">Back to cart</Link>
              <a href="tel:+971569578414" className="text-gray-600 text-sm hover:underline">Contact us: +971 56 957 8414</a>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function NomodReturnPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading...</div>}>
      <ReturnContent />
    </Suspense>
  );
}
