'use client';

import Link from 'next/link';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';

// Full phone number with country code (old bookings saved the code separately)
function fullPhone(contact: any) {
  const phone = (contact?.phone || '').replace(/[\s()-]/g, '');
  if (!phone) return '-';
  if (phone.startsWith('+')) return phone;
  const cc = (contact?.countryCode || '').replace(/\s/g, '');
  return `${cc}${phone.replace(/^0+/, '')}`;
}

function paymentLabel(b: any) {
  if (b.paymentMethod === 'pay_later' || b.paymentMethod === 'cash' || b.paymentIntentId?.startsWith('pay_later_')) return 'Pay later (cash on arrival)';
  if (b.paymentMethod === 'nomod') return 'Online - Nomod';
  if (b.paymentMethod === 'stripe') return 'Online - Stripe';
  return 'Card';
}

function fmtDateTime(v?: string) {
  return v ? new Date(v).toLocaleString() : '-';
}

function Row({ label, value }: { label: string; value: any }) {
  return (
    <div className="flex justify-between gap-4 py-2 border-b border-gray-100 text-sm">
      <span className="text-gray-500 shrink-0">{label}</span>
      <span className="text-gray-900 font-medium text-right break-words min-w-0">{value === undefined || value === null || value === '' ? '-' : value}</span>
    </div>
  );
}

export default function Dashboard() {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<string>('');
  const [loading, setLoading] = useState(false);
  
  // B2B Inquiries State
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(true);

  // Bookings State
  const [bookings, setBookings] = useState<any[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);

  useEffect(() => {
    fetchInquiries();
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
        const res = await fetch(`/api/bookings`);
        const json = await res.json();
        if (json.success) {
            setBookings(json.data);
        }
    } catch (error) {
        console.error('Failed to fetch bookings', error);
    } finally {
        setLoadingBookings(false);
    }
  };

  const fetchInquiries = async () => {
    try {
        const res = await fetch(`/api/b2b`);
        const json = await res.json();
        if (json.success) {
            setInquiries(json.data);
        }
    } catch (error) {
        console.error('Failed to fetch inquiries', error);
    } finally {
        setLoadingInquiries(false);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      setStatus('Please select an image.');
      return;
    }

    setLoading(true);
    setStatus('');

    const data = new FormData();
    data.append('name', formData.name);
    data.append('description', formData.description);
    data.append('image', file);

    try {
      const res = await fetch(`/api/categories`, {
        method: 'POST',
        body: data,
      });

      const result = await res.json();

      if (result.success) {
        setStatus('Category created successfully!');
        setFormData({ name: '', description: '' });
        setFile(null);
        // Reset file input manually if needed
        const fileInput = document.getElementById('imageInput') as HTMLInputElement;
        if(fileInput) fileInput.value = '';
      } else {
        setStatus(`Error: ${result.error}`);
      }
    } catch (error) {
        console.error(error);
      setStatus('Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-[#181E4B]">Manage Content</h1>
        <div className="flex gap-4 my-8">
             <Link href="/dashboard/create" className="bg-[#F85E46] text-white px-4 py-2 rounded-lg hover:bg-[#e54d36] transition">
                 + New Package
              </Link>
              <Link href="/dashboard/categories/create" className="bg-[#181E4B] text-white px-4 py-2 rounded-lg hover:bg-[#12163a] transition">
              + New Category
              </Link>
              <Link href="/dashboard/manage" className="bg-[#181E4B] text-white px-4 py-2 rounded-lg hover:bg-[#12163a] transition">
              Content
              </Link>
              <Link href="/dashboard/blogs" className="bg-[#DF6951] text-white px-4 py-2 rounded-lg hover:bg-[#c85a43] transition">
              Manage Blogs
              </Link>
              <Link href="/dashboard/header" className="bg-[#181E4B] text-white px-4 py-2 rounded-lg hover:bg-[#12163a] transition">
              Manage Header
              </Link>
              <Link href="/dashboard/offers" className="bg-[#181E4B] text-white px-4 py-2 rounded-lg hover:bg-[#12163a] transition">
              Manage Offers
              </Link>
              <Link href="/dashboard/sections" className="bg-[#181E4B] text-white px-4 py-2 rounded-lg hover:bg-[#12163a] transition">
                    Manage Sections
                    </Link>
          </div>
      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* Category Creation Form */}
        {/* <div className="bg-white p-8 rounded-xl shadow-md max-w-md mx-auto">
            <div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                Create Category
            </h2>
            </div>
            <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="rounded-md shadow-sm -space-y-px">
                <div className="mb-4">
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Category Name
                </label>
                <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    className="mt-1 appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="e.g. Hiking"
                    value={formData.name}
                    onChange={handleInputChange}
                />
                </div>
                <div className="mb-4">
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                    Description
                </label>
                <textarea
                    id="description"
                    name="description"
                    required
                    rows={3}
                    className="mt-1 appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="Description of the category"
                    value={formData.description}
                    onChange={handleInputChange}
                />
                </div>
                <div className="mb-4">
                <label htmlFor="imageInput" className="block text-sm font-medium text-gray-700">
                    Category Image
                </label>
                <input
                    id="imageInput"
                    name="image"
                    type="file"
                    accept="image/*"
                    required
                    className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                    onChange={handleFileChange}
                />
                </div>
            </div>

            <div>
                <button
                type="submit"
                disabled={loading}
                className={`group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white ${
                    loading ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-700'
                } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500`}
                >
                {loading ? 'Creating...' : 'Create Category'}
                </button>
            </div>
            {status && (
                <div className={`text-center text-sm ${status.includes('Error') ? 'text-red-600' : 'text-green-600'}`}>
                {status}
                </div>
            )}
            </form>
        </div> */}

        {/* Bookings Section */}
        <div className="bg-white p-8 rounded-xl shadow-md">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b pb-4">
                Recent Bookings
            </h2>
            
            {loadingBookings ? (
                <div className="text-center py-8 text-gray-500">Loading bookings...</div>
            ) : bookings.length === 0 ? (
                <div className="text-center py-8 text-gray-500">No bookings yet.</div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ref ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pick Up Location</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Package</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Guests</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {bookings.map((booking) => (
                                <tr key={booking._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500 font-mono">
                                        {booking._id.substring(booking._id.length - 6).toUpperCase()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {new Date(booking.date).toLocaleDateString()}
                                        {booking.time && (
                                            <>
                                                <br/>
                                                <span className="text-xs text-gray-500">{booking.time}</span>
                                            </>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        <div className="font-medium">{booking.contactInfo?.firstName} {booking.contactInfo?.lastName}</div>
                                        <div className="text-xs text-gray-500">{booking.contactInfo?.email}</div>
                                        <div className="text-xs text-gray-500">{fullPhone(booking.contactInfo)}</div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        <div className="max-w-[150px] truncate" title={booking.contactInfo?.pickupLocation || 'Not provided'}>
                                            {booking.contactInfo?.pickupLocation || '-'}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <div className="font-medium text-gray-900 truncate max-w-[150px]" title={booking.title}>{booking.title}</div>
                                        <div className="text-xs text-blue-500">{booking.optionTitle}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {booking.guestDetails?.totalGuests || 0}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                                        {booking.pricing?.totalPrice?.toLocaleString()} AED
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex flex-col gap-1">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full w-fit ${
                                                booking.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                                {booking.paymentStatus || 'Pending'}
                                            </span>
                                            <span className="text-[10px] text-gray-500 uppercase">
                                                {(booking.paymentMethod === 'pay_later' || booking.paymentMethod === 'cash' || booking.paymentIntentId?.startsWith('pay_later_')) 
                                                    ? 'User will pay by cash' 
                                                    : 'Card'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                         <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                            booking.status === 'confirmed' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                                        }`}>
                                            {booking.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <button
                                            onClick={() => setSelectedBooking(booking)}
                                            className="text-sm font-semibold text-[#F85E46] hover:underline"
                                        >
                                            View more
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>

        {/* B2B Inquiries Section */}
        <div className="bg-white p-8 rounded-xl shadow-md">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b pb-4">
                B2B Inquiries & Partnerships
            </h2>
            
            {loadingInquiries ? (
                <div className="text-center py-8 text-gray-500">Loading inquiries...</div>
            ) : inquiries.length === 0 ? (
                <div className="text-center py-8 text-gray-500">No inquiries yet.</div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact Name</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Country</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Message</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {inquiries.map((inquiry) => (
                                <tr key={inquiry._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {new Date(inquiry.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {inquiry.companyName}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {inquiry.fullName}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <a href={`mailto:${inquiry.businessEmail}`} className="text-indigo-600 hover:underline">
                                           {inquiry.businessEmail}
                                        </a>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {inquiry.phone}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {inquiry.country}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate" title={inquiry.message}>
                                        {inquiry.message}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>

      </div>

      {/* Booking details pop-up */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white">
              <h3 className="text-lg font-bold text-gray-900">
                Booking {selectedBooking._id.substring(selectedBooking._id.length - 6).toUpperCase()}
              </h3>
              <button
                onClick={() => setSelectedBooking(null)}
                className="text-gray-500 hover:text-gray-800 text-2xl leading-none"
                aria-label="Close"
              >
                &times;
              </button>
            </div>

            <div className="px-6 py-4 space-y-6">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#F85E46] mb-1">Tour</h4>
                <Row label="Tour" value={selectedBooking.title} />
                <Row label="Option" value={selectedBooking.optionTitle} />
                <Row label="Tour date" value={selectedBooking.date ? new Date(selectedBooking.date).toLocaleDateString() : '-'} />
                <Row label="Time" value={selectedBooking.time} />
                <Row label="Pickup location" value={selectedBooking.contactInfo?.pickupLocation} />
                <Row label="Transfer type" value={selectedBooking.transferType} />
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#F85E46] mb-1">Customer</h4>
                <Row label="Name" value={`${selectedBooking.contactInfo?.firstName || ''} ${selectedBooking.contactInfo?.lastName || ''}`.trim()} />
                <Row label="Email" value={selectedBooking.contactInfo?.email} />
                <Row label="Phone" value={fullPhone(selectedBooking.contactInfo)} />
                <Row label="Country code" value={selectedBooking.contactInfo?.countryCode} />
                <Row label="Special requests" value={selectedBooking.contactInfo?.specialRequests} />
                <Row label="Account" value={selectedBooking.user ? 'Logged-in customer' : 'Guest'} />
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#F85E46] mb-1">Guests</h4>
                <Row label="Adults" value={selectedBooking.guestDetails?.adults} />
                <Row label="Children" value={selectedBooking.guestDetails?.children} />
                <Row label="Infants" value={selectedBooking.guestDetails?.infants} />
                <Row label="Group guests / vehicles" value={selectedBooking.guestDetails?.guests} />
                <Row label="Total guests" value={selectedBooking.guestDetails?.totalGuests} />
              </div>

              {selectedBooking.extraServices?.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#F85E46] mb-1">Extra services</h4>
                  {selectedBooking.extraServices.map((x: any, i: number) => (
                    <Row key={i} label={`${x.name}${x.quantity ? ' x ' + x.quantity : ''}`} value={x.total !== undefined ? `${x.total} AED` : x.price !== undefined ? `${x.price} AED` : ''} />
                  ))}
                </div>
              )}

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#F85E46] mb-1">Payment</h4>
                <Row label="Total amount" value={`${selectedBooking.pricing?.totalPrice?.toLocaleString() ?? '-'} ${selectedBooking.pricing?.currency || 'AED'}`} />
                <Row label="Payment status" value={selectedBooking.paymentStatus} />
                <Row label="Payment method" value={paymentLabel(selectedBooking)} />
                <Row label="Payment reference" value={selectedBooking.paymentIntentId} />
                <Row label="Booking status" value={selectedBooking.status} />
                <Row label="Booked on" value={fmtDateTime(selectedBooking.createdAt)} />
                <Row label="Booking ID" value={selectedBooking._id} />
              </div>
            </div>

            <div className="px-6 py-4 border-t flex justify-end sticky bottom-0 bg-white">
              <button
                onClick={() => setSelectedBooking(null)}
                className="bg-[#181E4B] text-white px-5 py-2 rounded-lg hover:bg-[#12163a] transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
