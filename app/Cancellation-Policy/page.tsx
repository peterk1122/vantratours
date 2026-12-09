import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'Cancellation Policy | Vantra Travel & Tourism',
  description: 'Read the cancellation and refund policy for tours and activities booked with Vantra Travel & Tourism.',
};

const EMAIL = 'info@vantratours.com';
const PHONE = '+971569578414';

export default function CancellationPolicyPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      <Header color="bg-[#181E4B]" />
      {/* Header is absolutely positioned: this keeps content below it */}
      <div className="h-[100px]" />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pb-20">
        <h1 className="text-2xl sm:text-3xl font-bold mt-6 mb-6">Cancellation Policy</h1>

        <div className="space-y-6 text-sm sm:text-base text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2">Desert Safari and City Tours</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                Cancel at least <b>24 hours before</b> the start time of your tour and you receive a{' '}
                <b>100% refund</b>.
              </li>
              <li>
                Cancellations made <b>less than 24 hours</b> before the start time are <b>not refunded</b>.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2">Attraction tickets</h2>
            <p>
              Attraction tickets are <b>non-refundable</b>. Once a ticket is booked it cannot be cancelled or refunded.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2">How to cancel</h2>
            <p>
              Email us at{' '}
              <a href={`mailto:${EMAIL}`} className="underline font-semibold">
                {EMAIL}
              </a>{' '}
              or contact us on WhatsApp at{' '}
              <a href={`https://wa.me/${PHONE.replace('+', '')}`} className="underline font-semibold">
                {PHONE}
              </a>{' '}
              with your booking details.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
