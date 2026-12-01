'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import B2BModal from '../modals/B2BModal';

// Replace each "#" with the real page address of your social account.
// Delete a whole { ... } block to hide that icon.
const socialLinks = [
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/Vantratours/',
    path: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/vantratours',
    path: 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z',
  },
];
// Links shown under "Company".
const companyLinks = [
  { label: 'About Us', href: '/about' },
  { label: 'Blog', href: '/blog' },
];

const ADDRESS = 'Office No. 61, 2nd Floor, Dubai Shopping Mall (Dubai Shopping Center), 2nd St, Al Murar, Deira, Dubai, United Arab';
const EMAIL = 'info@vantratours.com';
const PHONE_DISPLAY = '+971569578414';
const PHONE_LINK = '+971569578414';

const PAYMENT_IMAGE = '/images/payment-methods.png';
const FALLBACK_LOGO = '/images/logo.webp';

type Logo = { url: string; alt: string };

const Footer: React.FC = () => {
  // null = abhi load ho raha hai (box reserved rehta hai, jump nahi hoga)
  const [logo, setLogo] = useState<Logo | null>(null);
  const [paymentFailed, setPaymentFailed] = useState(false);
  const [isB2BModalOpen, setIsB2BModalOpen] = useState(false);
  const paymentRef = useRef<HTMLImageElement>(null);

  // Logo: API se lo, fail ho to fallback
  useEffect(() => {
    let cancelled = false;
    const loadLogo = async () => {
      try {
        const res = await fetch('/api/header-config', { cache: 'no-store' });
        const json = await res.json();
        if (cancelled) return;
        if (json.success && json.data?.logo?.url) {
          setLogo({ url: json.data.logo.url, alt: json.data.logo.alt || 'Logo' });
        } else {
          setLogo({ url: FALLBACK_LOGO, alt: 'Logo' });
        }
      } catch (error) {
        console.error('Failed to load footer logo', error);
        if (!cancelled) setLogo({ url: FALLBACK_LOGO, alt: 'Logo' });
      }
    };
    loadLogo();
    return () => {
      cancelled = true;
    };
  }, []);

  // Agar image hydration se pehle hi fail ho chuki ho to onError miss ho jata hai, isliye yahan check
  useEffect(() => {
    const img = paymentRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setPaymentFailed(true);
    }
  }, []);

  return (
    <footer className="bg-[#9DBBE3] text-white">
      <B2BModal isOpen={isB2BModalOpen} onClose={() => setIsB2BModalOpen(false)} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10">
        {/* Fixed 3-column grid: layout kabhi nahi hilega */}
        <div className="grid grid-cols-1 gap-8 items-center justify-items-center md:grid-cols-3">
          {/* Logo (fixed size box) */}
          <Link
            href="/"
            className="flex h-16 w-48 items-center justify-center md:justify-start md:justify-self-start"
          >
            {logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logo.url}
                alt={logo.alt}
                className="h-16 w-auto max-w-full object-contain"
              />
            )}
          </Link>

          {/* Follow us */}
          <div className="flex flex-col items-center gap-3">
            <span className="text-xs font-semibold">Follow Us:</span>
            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  aria-label={social.name}
                  target={social.href.startsWith('http') ? '_blank' : undefined}
                  rel={social.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="w-8 h-8 rounded-full bg-white/90 text-[#5B86C5] flex items-center justify-center hover:bg-white hover:scale-110 transition"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d={social.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {/* Payment methods: box hamesha rehta hai, sirf image hide hoti hai */}
          <div className="flex h-8 items-center md:justify-self-end">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={paymentRef}
              src={PAYMENT_IMAGE}
              alt="Accepted payment methods"
              className={`h-8 w-auto ${paymentFailed ? 'invisible' : ''}`}
              onError={() => setPaymentFailed(true)}
            />
          </div>
        </div>

        {/* Company and Information */}
        <div className="mt-10 pt-8 border-t border-white/40 grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-3xl mx-auto sm:mx-0">
          <div>
            <h3 className="text-lg font-bold text-[#061f40] mb-4">Company</h3>
            <ul className="space-y-3 text-sm">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-white font-bold hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => setIsB2BModalOpen(true)}
                  className="text-white font-bold hover:underline text-left"
                >
                  B2B Partnerships &amp; Collaborations
                </button>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="text-white font-bold hover:underline">
                  Terms and Conditions
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold text-[#061f40] mb-4">Catch Us</h3>
            <div className="space-y-3 text-sm">
              <p className="text-white font-bold">{ADDRESS}</p>
              <p>
                <a href={`mailto:${EMAIL}`} className="text-white font-bold hover:underline break-all">
                  {EMAIL}
                </a>
              </p>
              <p>
                <a href={`tel:${PHONE_LINK}`} className="text-white font-bold hover:underline">
                  {PHONE_DISPLAY}
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
