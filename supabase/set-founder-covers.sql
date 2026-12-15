-- ============================================================================
-- Magic City Culture — attach Joshua's verified covers to his live books
-- ============================================================================
-- Run in the Supabase SQL editor for project ekdgbjnztnfrfjrhljpz, AFTER the
-- cover files have been uploaded in the dashboard (Storage -> covers bucket)
-- to the storage paths listed in covers-manifest.json (folder = founder
-- collector id f0000000-0000-4000-8000-000000000001). Safe to re-run: each
-- statement just sets the same public URL again.
--
-- NOTE for Joshua's own uploads later: before he can add or edit covers on
-- these seeded books from the site, the founder profile must be claimed
-- (one-time, needs his auth.users id):
--   update public.collectors
--      set auth_user_id = (select id from auth.users where email = '<the email he signed up with>')
--    where handle = 'joshua';
-- ============================================================================

update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-cold-dead-hands-1.jpg' where id = '456559ee-6a2a-5e43-a697-12c0d1027414';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-tmnt-300-raphael.jpg' where id = '7456dfc2-2955-5714-a9e0-826588fdecee';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-nife-wars-1-3d.jpg' where id = '1f993e1d-50aa-52f7-b644-0f922db7f9a0';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-nife-wars-1-foil.jpg' where id = '9c7f3276-ce79-50c6-bd87-bbc750b6bb1e';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-nife-wars-2-foil.jpg' where id = '1b7f96c3-18c6-5f45-b370-e7922bec832d';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-chainkata-1-liefeld-bw.jpg' where id = '57bdd7d3-c9ae-5a15-9502-6be5d023a407';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-walking-dead-1.jpg' where id = '6e1970b2-b60a-5bb2-84b4-0ebd26ba4059';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-absolute-batman-6-mann-foil.jpg' where id = '05b240f3-98df-552c-9a41-b6e826d69449';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-nife-wars-3-metal.jpg' where id = 'df18f6ad-f1e4-577c-9791-a7a2c0c83775';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-secret-wars-8-suayan.jpg' where id = '92365c6e-7538-5796-aa48-fb4c2fde98d6';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-wolverine-4-grassetti.jpg' where id = '3536e762-192d-57db-96a0-c60a83179524';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-darkseid-vs-world-1-giang.jpg' where id = '5b8a9fd7-3161-584e-8324-8256ee4c05c2';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-frankenstein-bw-zavala.jpg' where id = '35568fec-28fe-5740-889e-cce6e75e1133';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-marvel-vs-dc-1.jpg' where id = '4a6170af-b388-5648-af0c-559a3316c677';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-grifter-badrock-1-yaep.jpg' where id = '66b4e960-71d8-5212-a7d8-93be85347c39';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-queen-in-black-4-stegman.jpg' where id = 'a065520d-e4ef-508c-a66e-736605a0fcf0';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-absolute-batman-24-lacchei.jpg' where id = 'd15cb9b3-2871-5d28-abe9-850b1f6ff644';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-absolute-batman-24-mora.jpg' where id = '1e0cf8f2-d5f3-520f-a8a6-a04458195464';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-batman-14-jim-lee.jpg' where id = '25d102f6-dd0d-589d-a07b-95d785f17a8a';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-absolute-batman-24-cvr-b.jpg' where id = '448a500f-e514-5ce3-a600-4244c4741511';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-adventures-superman-501-foil.jpg' where id = '1d33dcc5-1318-53ef-b18b-aed7e7ef5a4d';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-darkseid-vs-world-1-giang.jpg' where id = '0fca41bd-846f-5910-a882-c2aaedf957f1';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-venom-lethal-protector-1-suayan-sketch.jpg' where id = '3441451c-19a0-5908-b6c7-d5400f630fcb';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-xmen-united-4-ross.jpg' where id = 'ef999953-a9f8-52cc-b716-6978e46ef187';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-walking-dead-192-red.jpg' where id = '3c16f310-2a8d-5c74-bb6b-3137761005f1';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-walking-dead-193.jpg' where id = '0bb70603-3e01-594d-9a2d-98f1e81c6e3a';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-avengelyne-1-benitez-bw.jpg' where id = 'e4843ebd-c77e-5a16-9ecb-03073ead28c5';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-nectar-1-kirkham.jpg' where id = 'a9d65ff3-414d-5981-bfe8-a52cf4a6e61c';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-look-out-1-bradstreet.jpg' where id = '36dc6043-609f-5403-b3c3-93d7b83cace5';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-thundercats-1-barends.jpg' where id = '050e5682-ba2b-55af-a3e8-a2c511270012';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-xmen-united-2-momoko.jpg' where id = '73cc5f39-2fb4-5099-85b0-a3334cb4eff3';
-- Dec 15, 2026: covers for four Founder books identified from his Whatnot orders (seller photos of the exact items) and DC's official Superman #41 Spears foil art.
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-gwenom-white-widow.jpg' where id = '85f4cacf-11b8-5532-bc16-e577ac2ce950';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-marios-punch-out.jpg' where id = '6e9aa364-991e-555b-945e-f44094f0cd51';
update public.comics set cover_url = 'https://ekdgbjnztnfrfjrhljpz.supabase.co/storage/v1/object/public/covers/f0000000-0000-4000-8000-000000000001/cover-gorkem-demir-blind-bag.jpg' where id = '86147e7c-00f1-5f3e-8759-54a64bf7c768';
update public.comics set cover_url = 'https://static.dc.com/2026-05/SUPERMAN-41---OTO-VARIANT-SPEARS.jpg' where id = '4a0a00ba-e135-540f-a654-2e9e62440a9b';
