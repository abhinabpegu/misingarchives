-- Optional attribution for article/poetry cover images ("Photo courtesy" / "Artwork by")
alter table public.articles
  add column if not exists cover_credit text,
  add column if not exists cover_credit_type text;
