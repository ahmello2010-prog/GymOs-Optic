-- Store member QR payload, QR image data URL, and member photo URL on public.members.
-- Optional enhancement migration: run in Supabase SQL Editor after 001_core_schema.sql.

alter table public.members
    add column if not exists qr_payload text,
    add column if not exists qr_data_url text,
    add column if not exists photo_url text;
