-- Holiday occasions + ambient / custom music for paid tiers.

alter table public.gifts drop constraint if exists gifts_occasion_check;
alter table public.gifts add constraint gifts_occasion_check check (occasion in (
  'birthday', 'anniversary', 'i-love-you', 'sorry', 'thank-you',
  'friendship', 'proposal', 'missing-you', 'congratulations', 'just-because',
  'christmas', 'new-year'
));

alter table public.gifts
  add column if not exists music_track_id text
    check (music_track_id is null or music_track_id in (
      'soft-piano', 'warm-strings', 'gentle-guitar', 'festive-glow',
      'midnight-sparkle', 'intimate-stars', 'soft-breeze', 'golden-light'
    )),
  add column if not exists music_r2_key text
    check (music_r2_key is null or music_r2_key ~ '^gifts/[0-9a-f-]{36}/[0-9a-f-]{36}\.m4a$');

alter table public.gifts drop constraint if exists gifts_music_premium_only;
alter table public.gifts add constraint gifts_music_premium_only check (
  music_track_id is null or package in ('premium', 'ultimate')
);

alter table public.gifts drop constraint if exists gifts_custom_music_ultimate_only;
alter table public.gifts add constraint gifts_custom_music_ultimate_only check (
  music_r2_key is null or package = 'ultimate'
);
