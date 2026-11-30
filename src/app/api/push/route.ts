import { NextResponse } from 'next/server';
import webpush from 'web-push';
import { createClient } from '@supabase/supabase-js';

if (process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    'mailto:contact@noubba.com',
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Simple 30-second cooldown per customer to prevent spam loops
const lastSentMap = new Map<string, number>();

export async function POST(req: Request) {
  try {
    const { customerId, title, body } = await req.json();

    if (!customerId || typeof customerId !== 'string') {
      return NextResponse.json({ error: 'Customer ID is required' }, { status: 400 });
    }

    // Cooldown check (max 1 push per 30s per customer)
    const nowMs = Date.now();
    const lastSent = lastSentMap.get(customerId) || 0;
    if (nowMs - lastSent < 30_000) {
      return NextResponse.json(
        { error: 'Notification déjà envoyée récemment.' },
        { status: 429 }
      );
    }

    const cleanTitle = String(title || "C'est votre tour !").trim().slice(0, 100);
    const cleanBody = String(body || 'Votre place est prête.').trim().slice(0, 250);

    // Verify customer has an active/frozen ticket AND check owner auth or fresh alerted_at
    const { data: activeTicket } = await supabase
      .from('queue')
      .select('id, barber_id, alerted_at')
      .eq('customer_id', customerId)
      .in('status', ['waiting', 'frozen'])
      .order('joined_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!activeTicket) {
      return NextResponse.json(
        { error: "Le client n'a pas de ticket actif dans la file" },
        { status: 403 }
      );
    }

    // Check optional Bearer token (shop owner) OR fresh alerted_at (< 60s old)
    let isAuthorized = false;
    const authHeader = req.headers.get('authorization');
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      const { data: userData } = await supabase.auth.getUser(token);
      if (userData?.user?.id) {
        const { data: ownedShop } = await supabase
          .from('barbers')
          .select('id')
          .eq('id', activeTicket.barber_id)
          .eq('user_id', userData.user.id)
          .maybeSingle();
        if (ownedShop) isAuthorized = true;
      }
    }

    if (!isAuthorized && activeTicket.alerted_at) {
      const alertedAgeMs = nowMs - new Date(activeTicket.alerted_at).getTime();
      if (alertedAgeMs >= -5_000 && alertedAgeMs <= 60_000) {
        isAuthorized = true;
      }
    }

    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized push request' }, { status: 403 });
    }

    const { data: customer, error: customerError } = await supabase
      .from('customers')
      .select('push_subscription')
      .eq('id', customerId)
      .single();

    if (customerError || !customer?.push_subscription) {
      return NextResponse.json({ error: 'Aucun abonnement push trouvé' }, { status: 404 });
    }

    try {
      await webpush.sendNotification(
        customer.push_subscription,
        JSON.stringify({ title: cleanTitle, body: cleanBody })
      );
      lastSentMap.set(customerId, nowMs);
    } catch (pushErr: any) {
      if (pushErr?.statusCode === 410 || pushErr?.statusCode === 404) {
        await supabase
          .from('customers')
          .update({ push_subscription: null })
          .eq('id', customerId);
      }
      return NextResponse.json(
        { error: 'Abonnement push expiré ou inaccessible' },
        { status: 410 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Push error:', error);
    return NextResponse.json(
      { error: "Échec de l'envoi de la notification" },
      { status: 500 }
    );
  }
}