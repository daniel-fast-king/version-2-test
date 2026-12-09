-- AFG P4B backend (Supabase / Postgres). Run once. The browser never writes these tables:
-- your Worker/Edge Function verifies the user's token, then calls these functions with the service role.
-- The package table below MUST match PKG in packages.js (ids, AI messages, formats, languages, lengths).

create table if not exists afg_packages(
 id text primary key, name text not null, price_etb int not null, ai_messages int not null,
 podcast text[] not null, video text[] not null, languages text[] not null, lengths text[] not null);
insert into afg_packages values
 ('bronze','Bronze',450,1000,'{deep}','{}','{Amharic}','{Default}'),
 ('silver','Silver',835,1050,'{deep,brief}','{short}','{Amharic}','{Default,Short}'),
 ('gold','Gold',1021,1100,'{deep,brief,critique}','{short,explainer}','{Amharic,English}','{Default,Short,Long}'),
 ('platinum','Platinum',1311,1150,'{deep,brief,critique,debate}','{short,explainer}','{Amharic,English}','{Default,Short,Long}'),
 ('diamond','Diamond',1601,1200,'{deep,brief,critique,debate}','{short,explainer}','{Amharic,English}','{Default,Short,Long}'),
 ('emerald','Emerald',1891,1250,'{deep,brief,critique,debate}','{short,explainer}','{Amharic,English}','{Default,Short,Long}'),
 ('elite','Elite',2181,1300,'{deep,brief,critique,debate}','{short,explainer}','{Amharic,English}','{Default,Short,Long}'),
 ('tegaru','Tegaru Special',989,1350,'{deep,brief,critique,debate}','{short,explainer}','{Amharic,English}','{Default,Short,Long}')
on conflict (id) do nothing;

create table if not exists afg_subscriptions(
 id uuid primary key default gen_random_uuid(), user_id uuid not null,
 package_id text not null references afg_packages(id), package_name text, amount_paid int, billing_period text default 'monthly',
 purchased_at timestamptz, expires_at timestamptz, ai_used int not null default 0,
 status text not null check (status in ('pending','active','expired','cancel_requested','cancelled','refund_pending','refunded')),
 payment_reference text, telegram_reference text, renewal_status text, cancellation_status text, created_at timestamptz default now());
create index if not exists afg_sub_user on afg_subscriptions(user_id, created_at desc);

create table if not exists afg_ai_free(user_id uuid primary key, used int not null default 0);
create table if not exists afg_ai_ledger(request_id text primary key, user_id uuid not null, sub_id uuid,
 state text not null check (state in ('reserved','committed','released')), created_at timestamptz default now());

create table if not exists afg_media_requests(
 id uuid primary key default gen_random_uuid(), user_id uuid not null, subscription_id uuid, package_id text not null,
 client_request_id text not null, type text not null check (type in ('audio','video')),
 topics jsonb not null, topic_labels jsonb, format text not null, language text not null, length text, aspect text,
 status text not null default 'pending' check (status in ('pending','processing','ready','failed')),
 title text, media_url text, download_url text, artwork_url text, thumbnail_url text, duration_sec int, error text,
 created_at timestamptz default now(), updated_at timestamptz default now(), unique(user_id, client_request_id));
create index if not exists afg_media_user on afg_media_requests(user_id, created_at desc);

alter table afg_subscriptions enable row level security; alter table afg_media_requests enable row level security;
alter table afg_ai_free enable row level security; alter table afg_ai_ledger enable row level security; alter table afg_packages enable row level security;
create policy "own subscriptions" on afg_subscriptions for select using (user_id = auth.uid());
create policy "own media" on afg_media_requests for select using (user_id = auth.uid());
create policy "read packages" on afg_packages for select using (true);
-- no insert/update policies: only the service role (your Worker, the bot, the payment webhook, the generator) writes.

-- the one live subscription that gives access (active or cancelling, not past expiry)
create or replace function afg_live_sub(p_user uuid) returns afg_subscriptions language sql stable as $$
 select * from afg_subscriptions where user_id=p_user and status in ('active','cancel_requested') and expires_at>now() order by expires_at desc limit 1 $$;

-- AI message: reserve BEFORE calling the AI, release if the AI fails. Atomic, idempotent on request_id, never negative / over limit.
create or replace function afg_ai_reserve(p_user uuid, p_rid text) returns jsonb language plpgsql security definer as $$
declare s afg_subscriptions; lim int; v_used int; led afg_ai_ledger;
begin
 select * into led from afg_ai_ledger where request_id=p_rid and user_id=p_user;
 if found and led.state<>'released' then return jsonb_build_object('ok',true,'duplicate',true); end if;
 select * into s from afg_subscriptions where user_id=p_user and status in ('active','cancel_requested') and expires_at>now() order by expires_at desc limit 1 for update;
 if found then
  select ai_messages into lim from afg_packages where id=s.package_id;
  if s.ai_used>=lim then return jsonb_build_object('ok',false,'error','ai_limit','usage',jsonb_build_object('used',s.ai_used,'limit',lim)); end if;
  update afg_subscriptions set ai_used=ai_used+1 where id=s.id returning ai_used into v_used;
  insert into afg_ai_ledger values(p_rid,p_user,s.id,'reserved') on conflict (request_id) do update set state='reserved', sub_id=s.id;
 else
  lim:=15; insert into afg_ai_free(user_id,used) values(p_user,0) on conflict do nothing;
  update afg_ai_free set used=used+1 where user_id=p_user and used<15 returning used into v_used;
  if v_used is null then return jsonb_build_object('ok',false,'error','ai_limit','usage',jsonb_build_object('used',15,'limit',15)); end if;
  insert into afg_ai_ledger values(p_rid,p_user,null,'reserved') on conflict (request_id) do update set state='reserved', sub_id=null;
 end if;
 return jsonb_build_object('ok',true,'usage',jsonb_build_object('used',v_used,'limit',lim));
end $$;

create or replace function afg_ai_release(p_user uuid, p_rid text) returns void language plpgsql security definer as $$
declare led afg_ai_ledger;
begin
 update afg_ai_ledger set state='released' where request_id=p_rid and user_id=p_user and state='reserved' returning * into led;
 if not found then return; end if;
 if led.sub_id is null then update afg_ai_free set used=greatest(0,used-1) where user_id=p_user;
 else update afg_subscriptions set ai_used=greatest(0,ai_used-1) where id=led.sub_id; end if;
end $$;
-- on a successful answer: update afg_ai_ledger set state='committed' where request_id=... (optional bookkeeping)

-- media request: entitlement is checked HERE, from afg_packages, never from what the browser sent
create or replace function afg_media_create(p_user uuid, p_rid text, p_type text, p_topics jsonb, p_labels jsonb, p_format text, p_lang text, p_len text, p_aspect text)
returns afg_media_requests language plpgsql security definer as $$
declare s afg_subscriptions; k afg_packages; r afg_media_requests;
begin
 select * into r from afg_media_requests where user_id=p_user and client_request_id=p_rid; if found then return r; end if; -- duplicate tap
 select * into s from afg_subscriptions where user_id=p_user and status in ('active','cancel_requested') and expires_at>now() order by expires_at desc limit 1;
 if not found then raise exception 'not_entitled'; end if;
 select * into k from afg_packages where id=s.package_id;
 if jsonb_typeof(p_topics)<>'array' or jsonb_array_length(p_topics)=0 then raise exception 'no_topics'; end if;
 if p_type='audio' then
  if not (p_format=any(k.podcast) and p_lang=any(k.languages) and coalesce(p_len,'Default')=any(k.lengths)) then raise exception 'not_entitled'; end if;
 elsif p_type='video' then
  if not (p_format=any(k.video) and p_lang=any(k.languages) and p_aspect=case p_format when 'short' then '9:16' else '16:9' end) then raise exception 'not_entitled'; end if;
 else raise exception 'bad_type'; end if;
 insert into afg_media_requests(user_id,subscription_id,package_id,client_request_id,type,topics,topic_labels,format,language,length,aspect)
 values(p_user,s.id,s.package_id,p_rid,p_type,p_topics,p_labels,p_format,p_lang,case when p_type='audio' then coalesce(p_len,'Default') end,case when p_type='video' then p_aspect end) returning * into r;
 return r;
end $$;
