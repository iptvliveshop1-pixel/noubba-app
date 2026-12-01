import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { checkPinLockout, recordPinFailure, clearPinFailures } from '@/lib/rateLimit';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: Request) {
  try {
    const { staffId, pin, action = 'list', appointmentId, status } = await req.json();

    if (!staffId || !pin) {
      return NextResponse.json({ error: 'Missing credentials' }, { status: 400 });
    }

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const lockKey = `appt:${staffId}:${ip}`;
    const lock = checkPinLockout(lockKey);
    if (lock.locked) {
      return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429 });
    }

    const { data: staff, error: staffErr } = await supabase
      .from('staff')
      .select('id, barber_id, name, access_pin')
      .eq('id', staffId)
      .single();

    if (staffErr || !staff || staff.access_pin !== String(pin)) {
      recordPinFailure(lockKey);
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    clearPinFailures(lockKey);

    if (action === 'update') {
      const allowed = ['confirmed', 'completed', 'cancelled'];
      if (!appointmentId || !allowed.includes(status)) {
        return NextResponse.json({ error: 'Invalid update' }, { status: 400 });
      }

      const { error: updErr } = await supabase
        .from('appointments')
        .update({ status })
        .eq('id', appointmentId)
        .eq('barber_id', staff.barber_id)
        .or(`staff_id.eq.${staff.id},staff_id.is.null`)
        .in('status', ['pending', 'confirmed', 'checked_in']);

      if (updErr) {
        return NextResponse.json({ error: updErr.message }, { status: 500 });
      }
      return NextResponse.json({ success: true });
    }

    const today = new Date().toISOString().slice(0, 10);

    const [{ data: barber }, { data: appointments, error: apptErr }] = await Promise.all([
      supabase
        .from('barbers')
        .select('currency, country_code, shop_name')
        .eq('id', staff.barber_id)
        .maybeSingle(),
      supabase
        .from('appointments')
        .select('*, services(service_name, duration_minutes, price_dh)')
        .eq('barber_id', staff.barber_id)
        .gte('appointment_date', today)
        .in('status', ['pending', 'confirmed', 'checked_in'])
        .or(`staff_id.eq.${staff.id},staff_id.is.null`)
        .order('appointment_date', { ascending: true })
        .order('start_time', { ascending: true }),
    ]);

    if (apptErr) {
      return NextResponse.json({ error: apptErr.message }, { status: 500 });
    }

    return NextResponse.json({
      appointments: appointments || [],
      currency: barber?.currency || 'DH',
      countryCode: barber?.country_code || '212',
      shopName: barber?.shop_name || '',
    });
  } catch (err) {
    console.error('Staff appointments API error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}