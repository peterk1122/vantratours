import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import PendingOrder from '@/models/PendingOrder';

const NOMOD_URL = 'https://api.nomod.com/v1/checkout';

export async function POST(request: Request) {
  try {
    const apiKey = process.env.NOMOD_API_KEY;
    if (!apiKey) {
      console.error('NOMOD_API_KEY is not set');
      return NextResponse.json({ success: false, error: 'Online payment is not available right now.' }, { status: 500 });
    }

    const { items, buyerInfo, amount } = await request.json();

    if (!Array.isArray(items) || items.length === 0 || !buyerInfo?.email) {
      return NextResponse.json({ success: false, error: 'Invalid order.' }, { status: 400 });
    }

    // The amount must equal the sum of the cart items
    const sum = Math.round(items.reduce((s: number, i: any) => s + Number(i.totalPrice || 0), 0) * 100) / 100;
    if (!(sum > 0) || Math.abs(sum - Number(amount)) > 0.01) {
      return NextResponse.json({ success: false, error: 'Order total mismatch. Please refresh the cart.' }, { status: 400 });
    }

    await dbConnect();
    const order = await PendingOrder.create({ items, buyerInfo, amount: sum, currency: 'AED' });
    const ref = order._id.toString();

    const base = (process.env.NEXT_PUBLIC_APP_URL || 'https://vantratours.com').replace(/\/$/, '');

    const nomodItems = items.map((i: any, idx: number) => {
      const price = (Math.round(Number(i.totalPrice) * 100) / 100).toFixed(2);
      return {
        item_id: `${ref}-${idx + 1}`,
        name: `${i.title}${i.optionTitle ? ' - ' + i.optionTitle : ''}`.slice(0, 120),
        quantity: 1,
        unit_amount: price,
        discount_type: 'flat',
        discount_amount: '0.00',
        total_amount: price,
        net_amount: price,
      };
    });

    const res = await fetch(NOMOD_URL, {
      method: 'POST',
      headers: { 'X-API-KEY': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reference_id: ref,
        amount: sum.toFixed(2),
        currency: 'AED',
        items: nomodItems,
        customer: {
          first_name: buyerInfo.firstName || '',
          last_name: buyerInfo.lastName || '',
          email: buyerInfo.email,
          phone_number: `${buyerInfo.countryCode || ''}${buyerInfo.phone || ''}`,
        },
        success_url: `${base}/booking/nomod-return?ref=${ref}`,
        failure_url: `${base}/cart?payment=failed`,
        cancelled_url: `${base}/cart?payment=cancelled`,
        metadata: { order: ref },
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.url || !data.id) {
      console.error('Nomod create checkout failed:', res.status, JSON.stringify(data));
      return NextResponse.json({ success: false, error: 'Could not start payment. Please try again.' }, { status: 502 });
    }

    order.nomodId = data.id;
    await order.save();

    return NextResponse.json({ success: true, url: data.url });
  } catch (error: any) {
    console.error('Nomod checkout error:', error);
    return NextResponse.json({ success: false, error: 'Could not start payment.' }, { status: 500 });
  }
}
