import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: Request) {
  try {
    const { bookingCode, last4, action = 'cancel' } = await req.json();

    const cleanCode = String(bookingCode || '').trim().toUpperCase();
    const cleanLast4 = String(last4 || '').replace(/\D/g, '');

    if (!cleanCode || cleanLast4.length !== 4) {
      return NextResponse.json(
        { error: 'Please enter the last 4 digits of your phone number.' },
        { status: 400 }
      );
    }

    const { data: appt, error } = await supabase
      .from('appointments')
      .select(
        'id, booking_code, customer_phone, appointment_date, start_time, status, barbers(shop_name, slug), services(service_name)'
      )
      .eq('booking_code', cleanCode)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !appt) {
      return NextResponse.json({ error: 'Booking not found.' }, { status: 404 });
    }

    const storedDigits = String(appt.customer_phone || '').replace(/\D/g, '');
    if (!storedDigits.endsWith(cleanLast4)) {
      return NextResponse.json(
        { error: 'Phone verification failed. Check the last 4 digits.' },
        { status: 403 }
      );
    }

    if (appt.status === 'cancelled') {
      return NextResponse.json({
        success: true,
        alreadyCancelled: true,
        appointment: {
          booking_code: appt.booking_code,
          appointment_date: appt.appointment_date,
          start_time: appt.start_time,
          shop_name: (appt.barbers as any)?.shop_name || '',
          slug: (appt.barbers as any)?.slug || '',
          service_name: (appt.services as any)?.service_name || '',
        },
      });
    }

    if (!['pending', 'confirmed'].includes(appt.status)) {
      return NextResponse.json(
        { error: 'This appointment can no longer be cancelled online.' },
        { status: 400 }
      );
    }

    if (action === 'cancel') {
      const { error: updErr } = await supabase
        .from('appointments')
        .update({ status: 'cancelled' })
        .eq('id', appt.id);

      if (updErr) {
        return NextResponse.json({ error: 'Could not cancel booking.' }, { status: 500 });
      }
    }

    return NextResponse.json({
      success: true,
      appointment: {
        booking_code: appt.booking_code,
        appointment_date: appt.appointment_date,
        start_time: appt.start_time,
        shop_name: (appt.barbers as any)?.shop_name || '',
        slug: (appt.barbers as any)?.slug || '',
        service_name: (appt.services as any)?.service_name || '',
      },
    });
  } catch (err) {
    console.error('Cancel booking API error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}