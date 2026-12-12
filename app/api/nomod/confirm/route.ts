import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import mongoose from 'mongoose';
import dbConnect from '@/lib/db';
import Booking from '@/models/Booking';
import PendingOrder from '@/models/PendingOrder';
import { verifyToken } from '@/lib/auth';
import { sendBookingConfirmation } from '@/lib/mail';

// Join country code + local number, e.g. ("+1876", "9876543565") -> "+18769876543565".
function fullPhone(countryCode?: string, phone?: string) {
  const p = (phone || '').replace(/[\s()-]/g, '');
  if (!p) return '';
  if (p.startsWith('+')) return p;
  const cc = (countryCode || '').replace(/\s/g, '');
  return `${cc}${p.replace(/^0+/, '')}`;
}

// Called by /booking/nomod-return. Asks Nomod if the checkout is paid and, only then,
// creates the bookings (exactly once, even if this is called twice).
export async function POST(request: Request) {
  try {
    const apiKey = process.env.NOMOD_API_KEY;
    if (!apiKey) return NextResponse.json({ success: false, error: 'Not configured' }, { status: 500 });

    const { ref } = await request.json();
    if (!ref || !mongoose.isValidObjectId(ref)) {
      return NextResponse.json({ success: false, error: 'Invalid reference' }, { status: 400 });
    }

    await dbConnect();
    const order = await PendingOrder.findById(ref);
    if (!order || !order.nomodId) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }
    if (order.status === 'completed') {
      return NextResponse.json({ success: true, paid: true });
    }

    // Ask Nomod for the real payment status
    const res = await fetch(`https://api.nomod.com/v1/checkout/${order.nomodId}`, {
      headers: { 'X-API-KEY': apiKey, 'Content-Type': 'application/json' },
      cache: 'no-store',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error('Nomod get checkout failed:', res.status, JSON.stringify(data));
      return NextResponse.json({ success: false, error: 'Could not check payment' }, { status: 502 });
    }

    if (data.status !== 'paid') {
      return NextResponse.json({ success: true, paid: false, status: data.status });
    }

    // Paid amount must match what we asked for
    if (Math.abs(Number(data.amount) - order.amount) > 0.01) {
      console.error('Nomod amount mismatch', data.amount, order.amount);
      return NextResponse.json({ success: false, error: 'Amount mismatch' }, { status: 400 });
    }

    // Claim the order so bookings are created only once
    const claimed = await PendingOrder.findOneAndUpdate(
      { _id: order._id, status: { $in: ['created', 'failed_save'] } },
      { status: 'processing' },
      { new: true }
    );
    if (!claimed) {
      // Another request is already saving it
      return NextResponse.json({ success: true, paid: true });
    }

    try {
      const cookieStore = await cookies();
      const token = cookieStore.get('token')?.value;
      let userId = null;
      if (token) {
        const decoded: any = verifyToken(token);
        if (decoded) userId = decoded.userId;
      }

      const items: any[] = order.items;
      const buyerInfo: any = order.buyerInfo;
      const created: any[] = [];

      for (const item of items) {
        const totalGuests =
          item.guests && item.guests > 0
            ? item.guests
            : (item.adults || 0) + (item.children || 0) + (item.infants || 0);

        const booking = await Booking.create({
          user: userId,
          package: item.packageId,
          title: item.title,
          date: new Date(item.date),
          time: item.timeSlot || undefined,
          optionTitle: item.optionTitle,
          guestDetails: {
            adults: item.adults || 0,
            children: item.children || 0,
            infants: item.infants || 0,
            guests: item.guests || 0,
            totalGuests,
          },
          extraServices: item.extraServices || [],
          pricing: { totalPrice: item.totalPrice, currency: 'AED' },
          contactInfo: {
            firstName: buyerInfo.firstName,
            lastName: buyerInfo.lastName,
            email: buyerInfo.email,
            phone: fullPhone(buyerInfo.countryCode, buyerInfo.phone), // includes the country code
            countryCode: buyerInfo.countryCode,
            pickupLocation: item.pickupLocation || buyerInfo.pickupLocation,
          },
          transferType: item.transferType || '-',
          paymentStatus: 'paid',
          paymentIntentId: `nomod_${order.nomodId}`,
          paymentMethod: 'nomod',
          status: 'confirmed',
        });
        created.push(booking);
      }

      await PendingOrder.updateOne({ _id: order._id }, { status: 'completed' });

      try {
        await sendBookingConfirmation(created);
      } catch (emailErr) {
        console.error('Failed to send confirmation email:', emailErr);
      }

      return NextResponse.json({ success: true, paid: true });
    } catch (saveErr) {
      console.error('Nomod booking save error:', saveErr);
      await PendingOrder.updateOne({ _id: order._id }, { status: 'failed_save' });
      return NextResponse.json({ success: false, error: 'Payment received but booking could not be saved' }, { status: 500 });
    }
  } catch (error: any) {
    console.error('Nomod confirm error:', error);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}
