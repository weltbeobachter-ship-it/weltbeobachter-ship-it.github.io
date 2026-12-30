create schema beqva_magazin;
revoke all on schema beqva_magazin from public,anon,authenticated;
grant usage on schema beqva_magazin to anon,authenticated;
create table beqva_magazin.refs(id text primary key check(id ~ '^[a-z0-9-]{1,160}$'));
create table beqva_magazin.docs (
 id text primary key check(id ~ '^[a-z0-9-]{1,160}$'), kind text not null check(kind in ('issue','article','category')),
 lang text not null check(lang in ('de','ar','en','tr','pl','ru')), data jsonb not null, previous_data jsonb, previous_at timestamptz, publish_at timestamptz, revision int not null default 1);
create table beqva_magazin.posts(
 id uuid primary key default gen_random_uuid(), author uuid not null references auth.users on delete cascade,
 target text not null, stars int check(stars between 1 and 5), body text not null check(length(body) between 5 and 1800),
 state text not null default 'pending' check(state in ('pending','visible','removed')),created timestamptz not null default now());
create unique index magazine_one_review on beqva_magazin.posts(author,target) where stars is not null and state <> 'removed';
create index magazine_posts_target on beqva_magazin.posts(target,state,created);
create index magazine_posts_author on beqva_magazin.posts(author,created);
create table beqva_magazin.actions(
 author uuid not null references auth.users on delete cascade, post uuid not null references beqva_magazin.posts on delete cascade,
 kind text not null check(kind in ('helpful','report')),created timestamptz not null default now(), primary key(post,author,kind));
create table beqva_magazin.confirmed_orders(order_ref text primary key);
create table beqva_magazin.metrics(day date default current_date,target text,kind text, hits bigint default 1,primary key(day,target,kind));
do $$ declare t text;begin
 foreach t in array array['confirmed_orders','refs','docs','posts','actions','metrics'] loop
 execute format('alter table beqva_magazin.%I enable row level security',t);
 execute format('revoke all on beqva_magazin.%I from public,anon,authenticated',t);
 end loop;end $$;
-- Private tables deny direct client access. Only the following constrained RPC is exposed.
create function beqva_magazin.dispatch(op text,p jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); t text:=p->>'target'; b text:=trim(p->>'body'); n int; r jsonb;
 boss boolean:=coalesce(auth.jwt()->>'aal'='aal2',false) and exists(select from beqva_launch.named_operators where user_id=u and not disabled and 'owner'=any(roles));
begin
 if octet_length(p::text)>50000 then raise exception 'size'; end if;
 if op='index' then return jsonb_build_object('owner',boss,'docs',coalesce((select jsonb_agg(d order by publish_at desc) from (
 select id,kind,lang,case when publish_at<=now() then data else previous_data end as data,
 case when publish_at<=now() then publish_at else previous_at end as publish_at
 from beqva_magazin.docs where publish_at<=now() or previous_at<=now()) d),'[]'));end if;
 if op='posts' then
 return coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'body',s.body,'stars',s.stars,'scent',s.scent,'photo',s.photo,'date',s.created,'mine',s.author=u,
 'votes',(select count(*) from beqva_magazin.actions a where a.post=s.id and kind='helpful'),
 'verified',s.stars is not null and exists(select from beqva_magazin.confirmed_orders v join public.orders o on o.id::text=v.order_ref join public.order_items i on i.order_id=o.id where o.user_id=s.author and i.product_id=s.target and o.is_mock is false and o.payment_status='paid' and o.order_status='delivered' and o.payment_provider='stripe' and o.payment_intent_id is not null)
 ) order by s.created desc) from beqva_magazin.posts s where target=t and state='visible'),'[]');end if;
 if u is null or not exists(select from auth.users where id=u and email_confirmed_at is not null and deleted_at is null) then raise exception 'login'; end if;
 if op='mine' then return coalesce((select jsonb_agg(to_jsonb(s)-'author' order by created desc) from beqva_magazin.posts s where author=u),'[]');end if;
 if op='post' or op='metric' then
 if not (exists(select from beqva_magazin.refs where id=t) or exists(select from beqva_magazin.docs where id=t and (publish_at<=now() or previous_at<=now())) or coalesce(t ~ '^story-[0-9]{1,2}$',false)) then raise exception 'target';end if;
 perform pg_advisory_xact_lock(hashtextextended('mag:'||u::text,0));
 if op='metric' then
 if p->>'kind' in ('read','click','store') then
 insert into beqva_magazin.metrics(target,kind) values(t,p->>'kind') on conflict(day,target,kind) do update set hits=beqva_magazin.metrics.hits+1;
 end if;return 'true';end if;
 n:=(p->>'stars')::int;
 if n is not null and not exists(select from beqva_magazin.refs where id=t) then raise exception 'invalid rating';end if;
 if b ~* '(https?://|www\.|[[:alnum:]]+@)' or exists(select from beqva_magazin.posts where author=u and (created>now()-interval '30 seconds' or (lower(body)=lower(b) and created>now()-interval '1 day'))) or (select count(*) from beqva_magazin.posts where author=u and created>now()-interval '1 hour')>=8 then raise exception 'rate';end if;
 if p?'scent' and (n is null or not exists(select from beqva_magazin.refs where id=t and fragrance)) then raise exception 'scent';end if;
 if p?'photo' and (n is null or p->>'consent' is distinct from 'yes') then raise exception 'consent';end if;
 insert into beqva_magazin.posts(author,target,stars,body,scent,photo) values(u,t,n,b,case when p?'scent' then array(select jsonb_array_elements_text(p->'scent')::smallint) end,p->>'photo');return 'true';end if;
 if op in ('helpful','report') then
 insert into beqva_magazin.actions(author,post,kind) select u,id,op from beqva_magazin.posts where id=(p->>'id')::uuid and state='visible' and author<>u on conflict do nothing;return 'true';end if;
 if op='delete' and not boss then delete from beqva_magazin.posts where id=(p->>'id')::uuid and author=u;return 'true';end if;
 if not boss then raise exception 'forbidden';end if;
 if op='import' then return to_jsonb(beqva_magazin.intake_batch(p->'batch'));end if;
 if op='admin' then return jsonb_build_object('intake',coalesce((select jsonb_agg(d.payload) from (select payload from beqva_magazin.intake order by created desc limit 100) d),'[]'),'docs',coalesce((select jsonb_agg(d) from beqva_magazin.docs d),'[]'),
 'queue',coalesce((select jsonb_agg((to_jsonb(s)-'author')||jsonb_build_object('reports',(select count(*) from beqva_magazin.actions where post=s.id and kind='report')) order by s.created desc) from beqva_magazin.posts s),'[]'),
 'metrics',coalesce((select jsonb_agg(m) from beqva_magazin.metrics m where day>=current_date-30),'[]'));end if;
 if op='delete' then delete from beqva_magazin.posts where id=(p->>'id')::uuid;return 'true';end if;
 if op='moderate' then update beqva_magazin.posts set state=p->>'state' where id=(p->>'id')::uuid;return 'true';end if;
 if op='save' then
 if length(trim(coalesce(p->>'title','')))<2 or p->>'art' not in ('cover','beauty','gift','care','campaign') or exists(select from jsonb_array_elements_text(p->'products') as item(pid) where not exists(select from beqva_magazin.refs where id=item.pid)) then raise exception 'content';end if;
 if p->>'publish' is not null and (p->>'checked' is distinct from 'yes' or (p->>'kind'='article' and length(trim(coalesce(b,'')))<30)) then raise exception 'review';end if;
 insert into beqva_magazin.docs as d(id,kind,lang,data,publish_at) values(p->>'id',p->>'kind',p->>'lang',p-'revision',(p->>'publish')::timestamptz)
 on conflict (id) do update set previous_data=case when d.publish_at<=now() then d.data else d.previous_data end, previous_at=case when d.publish_at<=now() then d.publish_at else d.previous_at end,data=excluded.data,publish_at=excluded.publish_at,revision=d.revision+1
 where d.revision=(p->>'revision')::int and d.lang=excluded.lang and d.kind=excluded.kind returning to_jsonb(d) into r;
 if r is null then raise exception 'conflict';end if;return r;end if;
 raise exception 'operation';end $$;
revoke all on function beqva_magazin.dispatch(text,jsonb) from public;
grant execute on function beqva_magazin.dispatch(text,jsonb) to anon,authenticated;
create function public.beqva_magazin_api(op text,p jsonb default '{}') returns jsonb language sql security invoker set search_path='' as $$select beqva_magazin.dispatch(op,p)$$;
revoke all on function public.beqva_magazin_api(text,jsonb) from public;
grant execute on function public.beqva_magazin_api(text,jsonb) to anon,authenticated;
