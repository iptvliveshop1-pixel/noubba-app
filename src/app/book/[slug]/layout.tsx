import type { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';

type Props = {
  params: Promise<{ slug: string }>;
  children: React.ReactNode;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  let cleanSlug = slug || '';
  try {
    cleanSlug = decodeURIComponent(cleanSlug);
  } catch {}

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey || !cleanSlug) {
    return {
      title: 'Book Online | Noubba',
      description: 'Book your appointment online in 10 seconds with instant WhatsApp confirmation.',
    };
  }

  const supabase = createClient(supabaseUrl, supabaseKey);
  const isUUID =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cleanSlug);

  const query = supabase
    .from('barbers')
    .select('shop_name, profile_image_url')
    .limit(1);

  const { data: shop } = isUUID
    ? await query.eq('id', cleanSlug).maybeSingle()
    : await query.eq('slug', cleanSlug.toLowerCase()).maybeSingle();

  const shopName = shop?.shop_name || 'Noubba';
  const title = `Book Online — ${shopName}`;
  const description = `Reserve your appointment at ${shopName} in 10 seconds. No app download, instant WhatsApp confirmation.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      ...(shop?.profile_image_url ? { images: [{ url: shop.profile_image_url }] } : {}),
    },
    twitter: {
      card: 'summary',
      title,
      description,
      ...(shop?.profile_image_url ? { images: [shop.profile_image_url] } : {}),
    },
  };
}

export default function BookShopLayout({ children }: Props) {
  return <>{children}</>;
}