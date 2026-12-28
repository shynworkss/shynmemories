-- SHYN Memories — Demo Seed Data (Riya & Sanu)
-- Clearly marked as is_demo = true so it is never confused with a live client project.
-- Note: Demo access code is "RIYASANU2026" (stored ONLY as SHA-256 hash).

do $$
declare
  v_org_id uuid := '11111111-1111-4111-8111-111111111111';
  v_wedding_id uuid := '22222222-2222-4222-8222-222222222222';
  v_venue_leela_id uuid := '33333333-3333-4333-8333-333333333331';
  v_venue_garden_id uuid := '33333333-3333-4333-8333-333333333332';
  v_haldi_id uuid := '44444444-4444-4444-8444-444444444441';
  v_mehendi_id uuid := '44444444-4444-4444-8444-444444444442';
  v_muhurtham_id uuid := '44444444-4444-4444-8444-444444444443';
  v_wedding_ev_id uuid := '44444444-4444-4444-8444-444444444444';
  v_reception_id uuid := '44444444-4444-4444-8444-444444444445';
  v_gal_haldi_id uuid := '55555555-5555-4555-8555-555555555551';
  v_gal_mehendi_id uuid := '55555555-5555-4555-8555-555555555552';
  v_gal_muhurtham_id uuid := '55555555-5555-4555-8555-555555555553';
  v_gal_films_id uuid := '55555555-5555-4555-8555-555555555554';
  v_gal_reels_id uuid := '55555555-5555-4555-8555-555555555555';
begin
  insert into public.organisations (id, name, slug)
  values (v_org_id, 'SHYN Creative Agency', 'shyn-bengaluru')
  on conflict (id) do nothing;

  insert into public.weddings (
    id, organisation_id, slug, is_demo, status,
    couple_name_one, couple_name_two, display_title, invitation_line,
    story_intro, closing_message, wedding_date, timezone, theme_key,
    theme_config, cover_image_url, cover_image_alt, illustration_url, illustration_alt,
    public_enabled, memories_enabled, no_index,
    seo_title, seo_description, rsvp_enabled, rsvp_deadline, rsvp_config,
    access_mode, download_policy, hosting_start_at, hosting_end_at, retention_status
  ) values (
    v_wedding_id,
    v_org_id,
    'riya-sanu',
    true,
    'published',
    'Riya',
    'Sanu',
    'Riya & Sanu',
    'Together with their families',
    'From chance monsoon coffees in Indiranagar to building a warm home together, every chapter has led us to this celebration with the people we love most.',
    'With overflowing hearts and gratitude, thank you for blessing our new beginning.',
    '2027-03-15T09:30:00+05:30',
    'Asia/Kolkata',
    'watercolor_invitation',
    '{
      "palette": {
        "paper": "#F8F0E7",
        "paperLight": "#FFF9F2",
        "ink": "#342522",
        "wine": "#682536",
        "wineDark": "#4B1926",
        "gold": "#B4935A",
        "goldLight": "#D8C49B",
        "sage": "#87927A",
        "muted": "#6E625B",
        "border": "#E7D9C9"
      },
      "fontPairing": "cormorant_dm_sans",
      "heroLayout": "illustrated_arch",
      "animationIntensity": "standard",
      "showCountdown": true,
      "countdownCompletedMessage": "The celebration has begun",
      "showStorySection": true,
      "showGalleryPreview": true,
      "showFaqsSection": true,
      "monogramText": "R & S"
    }'::jsonb,
    '/demo/wedding-sample.svg',
    'Sample wedding visual for Riya and Sanu',
    '/illustrations/couple-arch.svg',
    'Watercolor floral arch illustration of Riya and Sanu',
    true,
    true,
    false,
    'Riya & Sanu — Wedding Invitation & Digital Memories',
    'Join Riya & Sanu in Bengaluru for Haldi, Mehendi, Muhurtham, Wedding Ceremony, and Reception.',
    true,
    '2027-03-05T23:59:00+05:30',
    '{
      "enabled": true,
      "requirePhone": false,
      "allowPlusOnes": true,
      "maxGuestsPerRsvp": 5,
      "collectDietaryNotes": true,
      "allowEventSelection": true,
      "privacyNotice": "Your RSVP details are visible only to Riya, Sanu, and SHYN event coordinators to plan seating and hospitality."
    }'::jsonb,
    'passcode',
    'web_only',
    '2027-03-01T00:00:00+05:30',
    '2028-03-01T00:00:00+05:30',
    'active'
  )
  on conflict (id) do nothing;

  insert into public.venues (
    id, wedding_id, name, address_line, city, state, postal_code, country,
    latitude, longitude, embed_enabled, parking_notes, arrival_notes
  ) values
  (
    v_venue_leela_id,
    v_wedding_id,
    'The Leela Palace Bengaluru (Demo Sample Venue)',
    '23, HAL Old Airport Road, Kodihalli',
    'Bengaluru',
    'Karnataka',
    '560008',
    'India',
    12.9606,
    77.6484,
    true,
    'Complimentary valet parking available at the Royal Ballroom portico.',
    'Please arrive 20 minutes early at the main palace entrance; golf carts are available from valet to the courtyard.'
  ),
  (
    v_venue_garden_id,
    v_wedding_id,
    'The Courtyard Lawns at The Leela Palace (Demo)',
    '23, HAL Old Airport Road, Garden Wing',
    'Bengaluru',
    'Karnataka',
    '560008',
    'India',
    12.9609,
    77.6488,
    true,
    'Valet parking at the Garden Wing gate.',
    'Outdoor sunlit lawn — comfortable footwear recommended for Haldi and Mehendi.'
  )
  on conflict (id) do nothing;

  insert into public.story_entries (id, wedding_id, title, body, event_date_label, image_url, image_alt, sort_order, is_visible)
  values
  (gen_random_uuid(), v_wedding_id, 'First Filter Coffee in Indiranagar', 'What began as a two-hour conversation over filter coffee during a July downpour turned into weekly walks beneath Bengaluru rain trees.', 'July 2021', '/demo/story-sample.svg', 'Sample watercolor illustration of two coffee cups in Indiranagar', 1, true),
  (gen_random_uuid(), v_wedding_id, 'The Coorg Sunrise Proposal', 'Surrounded by misty coffee estates and quiet hills, Sanu asked a lifelong question as the morning sun broke over the valley.', 'January 2025', '/demo/wedding-sample.svg', 'Sample illustration representing the Coorg proposal', 2, true),
  (gen_random_uuid(), v_wedding_id, 'Two Families, One Celebration', 'We cannot wait to welcome our loved ones from near and far to celebrate four joyful gatherings in Bengaluru.', 'November 2026', '/illustrations/palace-bengaluru.svg', 'Architectural illustration of the Bengaluru celebration venue', 3, true);

  insert into public.wedding_events (
    id, wedding_id, event_type, title, slug, caption, description,
    event_date, start_time, end_time, timezone, venue_id, cover_image_url, cover_image_alt,
    accent_config, sort_order, is_visible
  ) values
  (v_haldi_id, v_wedding_id, 'haldi', 'Haldi Ceremony', 'haldi', 'A splash of yellow, a lifetime of joy.', 'Morning blessings with turmeric, marigold garlands, folk songs, and fresh coconut water on the courtyard lawn.', '2026-11-20', '09:30', '12:30', 'Asia/Kolkata', v_venue_garden_id, '/demo/haldi-sample.svg', 'Demo sample Haldi artwork', '{"accentColor":"#D49B2A","accentSoft":"#FBF1D4","motif":"marigold","dressCode":"Sunshine yellow, ivory, or pastel florals","guestNotes":"Light cotton silhouettes are ideal for morning sun."}'::jsonb, 1, true),
  (v_mehendi_id, v_wedding_id, 'mehendi', 'Mehendi Afternoon', 'mehendi', 'Hands adorned, hearts entwined.', 'An unhurried garden afternoon of henna artistry, acoustic sitar melodies, chaat counters, and laughter.', '2026-11-20', '16:00', '19:30', 'Asia/Kolkata', v_venue_garden_id, '/demo/mehendi-sample.svg', 'Demo sample Mehendi artwork', '{"accentColor":"#5E7354","accentSoft":"#ECF0E8","motif":"henna","dressCode":"Sage green, olive, or botanical prints","guestNotes":"Mehendi artists will be seated near the east pergola from 4:00 PM."}'::jsonb, 2, true),
  (v_muhurtham_id, v_wedding_id, 'muhurtham', 'Muhurtham', 'muhurtham', 'Two souls, one sacred promise.', 'Sacred morning Vedic rituals beneath the floral mandap as the auspicious hour unfolds.', '2026-11-22', '07:15', '09:30', 'Asia/Kolkata', v_venue_leela_id, '/demo/muhurtham-sample.svg', 'Demo sample Muhurtham artwork', '{"accentColor":"#9B2E36","accentSoft":"#F7EAE7","motif":"diya","dressCode":"Traditional silk sarees, veshtis, or classic ethnic wear","guestNotes":"Breakfast and filter coffee will be served from 7:00 AM."}'::jsonb, 3, true),
  (v_wedding_ev_id, v_wedding_id, 'wedding', 'Wedding Ceremony', 'wedding', 'Together forever, surrounded by love.', 'The exchange of garlands, blessing showers of rice and petals, and formal wedding portraits.', '2026-11-22', '09:30', '12:30', 'Asia/Kolkata', v_venue_leela_id, '/demo/wedding-sample.svg', 'Demo sample Wedding Ceremony artwork', '{"accentColor":"#682536","accentSoft":"#F8F0E7","motif":"floral","dressCode":"Ivory, wine, gold, or festive Indian attire","guestNotes":"Traditional banana-leaf sadya lunch follows at 12:45 PM."}'::jsonb, 4, true),
  (v_reception_id, v_wedding_id, 'reception', 'Evening Reception', 'reception', 'Candlelight, music, and a toast to forever.', 'An evening of warm toasts, live jazz & acoustic fusion, dinner, and dancing beneath palace chandeliers.', '2026-11-22', '19:00', '23:00', 'Asia/Kolkata', v_venue_leela_id, '/demo/reception-sample.svg', 'Demo sample Reception artwork', '{"accentColor":"#B87B77","accentSoft":"#F7ECEB","motif":"sparkle","dressCode":"Formal evening wear, cocktail sarees, or tailored suits","guestNotes":"Valet service remains open until midnight."}'::jsonb, 5, true)
  on conflict (id) do nothing;

  insert into public.schedule_items (wedding_id, event_id, venue_id, title, description, starts_at, ends_at, timezone, sort_order, is_visible) values
  (v_wedding_id, v_haldi_id, v_venue_garden_id, 'Haldi & Marigold Blessings', 'Welcome drinks and traditional turmeric ritual', '2026-11-20T09:30:00+05:30', '2026-11-20T12:30:00+05:30', 'Asia/Kolkata', 1, true),
  (v_wedding_id, v_mehendi_id, v_venue_garden_id, 'Mehendi & High Tea', 'Henna artistry, acoustic music, and courtyard tea', '2026-11-20T16:00:00+05:30', '2026-11-20T19:30:00+05:30', 'Asia/Kolkata', 2, true),
  (v_wedding_id, v_muhurtham_id, v_venue_leela_id, 'Morning Muhurtham', 'Mandap rituals & auspicious Mangalsutra ceremony', '2026-11-22T07:15:00+05:30', '2026-11-22T09:30:00+05:30', 'Asia/Kolkata', 3, true),
  (v_wedding_id, v_wedding_ev_id, v_venue_leela_id, 'Wedding Ceremony & Sadya Lunch', 'Varmala, pheras, and celebratory lunch', '2026-11-22T09:30:00+05:30', '2026-11-22T14:00:00+05:30', 'Asia/Kolkata', 4, true),
  (v_wedding_id, v_reception_id, v_venue_leela_id, 'Evening Reception & Dinner', 'Grand Ballroom reception and music', '2026-11-22T19:00:00+05:30', '2026-11-22T23:00:00+05:30', 'Asia/Kolkata', 5, true);

  insert into public.faqs (wedding_id, question, answer, sort_order, is_visible) values
  (v_wedding_id, 'Is parking available at the venue?', 'Yes, complimentary valet parking is available at both the Royal Ballroom portico and the Garden Wing entrance.', 1, true),
  (v_wedding_id, 'What is the dress code for each celebration?', 'Haldi welcomes sunshine yellow and light cottons; Mehendi leans into sage and botanical prints; Muhurtham and Wedding celebrate traditional silks; Reception is formal evening attire.', 2, true),
  (v_wedding_id, 'Can I bring a guest or family member?', 'Please check your personal invitation note and select the total number of guests attending in the RSVP form below.', 3, true),
  (v_wedding_id, 'Are children welcome?', 'Absolutely! Little ones are warmly welcomed across all ceremonies, and quiet family seating is available inside the ballroom.', 4, true),
  (v_wedding_id, 'When will the wedding photographs and films be ready?', 'Preview highlights and private digital memories will appear in the protected Memories gallery after the celebrations, curated by SHYN.', 5, true);

  -- Galleries & sample media items (private by default!)
  insert into public.galleries (id, wedding_id, event_id, title, slug, description, collection_type, is_private, allow_download, sort_order, published_at) values
  (v_gal_haldi_id, v_wedding_id, v_haldi_id, 'Haldi Morning', 'haldi', 'Sunlit marigold laughter and turmeric blessings.', 'haldi', true, true, 1, now()),
  (v_gal_mehendi_id, v_wedding_id, v_mehendi_id, 'Mehendi Courtyard', 'mehendi', 'Henna artistry and garden portraits.', 'mehendi', true, true, 2, now()),
  (v_gal_muhurtham_id, v_wedding_id, v_muhurtham_id, 'Muhurtham & Vows', 'muhurtham', 'Sacred morning rituals beneath the mandap.', 'muhurtham', true, true, 3, now()),
  (v_gal_films_id, v_wedding_id, null, 'Cinematic Films', 'cinematic-films', 'Teaser and highlight films crafted by SHYN.', 'films', true, false, 4, now()),
  (v_gal_reels_id, v_wedding_id, null, 'Social Reels & BTS', 'reels', 'Vertical smartphone keepsakes ready for sharing.', 'reels', true, true, 5, now())
  on conflict (id) do nothing;

  insert into public.media_items (
    wedding_id, gallery_id, media_type, title, caption, alt_text, orientation,
    width, height, duration_seconds, storage_provider, storage_bucket, storage_key,
    thumbnail_key, original_download_enabled, approval_status, is_published, sort_order
  ) values
  (v_wedding_id, v_gal_haldi_id, 'photo', 'Marigold Shower (Demo)', 'Morning blessings on the courtyard lawn.', 'Demo sample Haldi illustration showing brass urli and marigolds', 'landscape', 1200, 900, null, 'demo', 'demo', '/demo/haldi-sample.svg', '/demo/haldi-sample.svg', false, 'published', true, 1),
  (v_wedding_id, v_gal_mehendi_id, 'photo', 'Henna Mandala Detail (Demo)', 'Intricate botanical motifs in the east pergola.', 'Demo sample Mehendi illustration showing botanical henna motif', 'landscape', 1200, 900, null, 'demo', 'demo', '/demo/mehendi-sample.svg', '/demo/mehendi-sample.svg', false, 'published', true, 1),
  (v_wedding_id, v_gal_muhurtham_id, 'photo', 'Sacred Lamp & Mandap (Demo)', 'Dawn light before the Muhurtham.', 'Demo sample Muhurtham illustration with brass diya', 'landscape', 1200, 900, null, 'demo', 'demo', '/demo/muhurtham-sample.svg', '/demo/muhurtham-sample.svg', false, 'published', true, 1),
  (v_wedding_id, v_gal_films_id, 'video', 'Riya & Sanu — Wedding Teaser (Demo)', 'A 90-second cinematic preview (sample placeholder until Mux/video upload is connected).', 'Demo video poster for Riya & Sanu wedding teaser', 'landscape', 1920, 1080, 92, 'demo', 'demo', '/demo/wedding-sample.svg', '/demo/wedding-sample.svg', false, 'published', true, 1),
  (v_wedding_id, v_gal_reels_id, 'video', 'First Look Reel (Demo)', 'Vertical keepsake formatted for mobile viewing.', 'Demo vertical reel poster for Reception', 'portrait', 1080, 1920, 28, 'demo', 'demo', '/demo/reception-sample.svg', '/demo/reception-sample.svg', true, 'published', true, 1);

  -- SHA-256 hash of "RIYASANU2026"
  insert into public.gallery_access_codes (wedding_id, code_hash, label)
  values (
    v_wedding_id,
    encode(digest('RIYASANU2026', 'sha256'), 'hex'),
    'Demo Guest Passcode (RIYASANU2026)'
  );

  insert into public.subscription_or_hosting_records (wedding_id, plan_name, start_at, end_at, status, grace_period_days, storage_limit_bytes)
  values (v_wedding_id, 'SHYN Signature Memory Vault (1 Year Demo)', '2026-11-01T00:00:00+05:30', '2027-11-01T00:00:00+05:30', 'active', 30, 53687091200);
end $$;
