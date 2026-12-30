alter table beqva_magazin.posts add column scent smallint[] check(scent is null or (array_ndims(scent)=1 and cardinality(scent)=4 and array_position(scent,null) is null and 1<=all(scent) and 5>=all(scent))),
 add column photo text check(photo is null or (length(photo)<=42000 and photo ~ '^/9j/[A-Za-z0-9+/]+={0,2}$'));
alter table beqva_magazin.refs add column fragrance boolean not null default false;
create table beqva_magazin.intake(
 kind text check(kind in ('product','partner','offer','commission')), code text check(code ~ '^[a-z0-9-]{1,160}$'),
 payload jsonb not null, created timestamptz not null default now(),primary key(kind,code));
alter table beqva_magazin.intake enable row level security;
revoke all on beqva_magazin.intake from public,anon,authenticated;
create unique index magazine_gtin on beqva_magazin.intake(lpad(payload->>'gtin',14,'0')) where kind='product' and nullif(payload->>'gtin','') is not null;
create unique index magazine_product_name on beqva_magazin.intake(lower(trim(payload->>'brand')),lower(trim(payload->>'name'))) where kind='product';
create function beqva_magazin.intake_batch(batch jsonb) returns integer language plpgsql set search_path='' as $$
declare rowdata jsonb; k text; v text; n integer:=0; host text;
begin
 if jsonb_typeof(batch) is distinct from 'array' or jsonb_array_length(batch) not between 1 and 100 then raise exception 'size';end if;
 for rowdata in select value from jsonb_array_elements(batch) loop
 k:=rowdata->>'kind';v:=rowdata->>'gtin';
 if k='product' then
 if coalesce(rowdata->>'source','') !~ '^https://[^/]+/' or length(trim(coalesce(rowdata->>'name','')))<2 or length(trim(coalesce(rowdata->>'brand','')))<1 or nullif(rowdata->>'rights','') is null or exists(select from beqva_magazin.refs where id=rowdata->>'code') then raise exception 'evidence';end if;
 if nullif(v,'') is not null and (v!~'^([0-9]{8}|[0-9]{12,14})$' or (select sum(substr(reverse(v),i,1)::int * case when i%2=0 then 3 else 1 end) from generate_series(1,length(v)) i)%10<>0) then raise exception 'gtin';end if;
 elsif k='partner' then
 if coalesce(rowdata->>'host','') !~ '^[a-z0-9-]+([.][a-z0-9-]+)+$' then raise exception 'host';end if;
 elsif k='offer' then
 select payload->>'host' into host from beqva_magazin.intake where kind='partner' and code=rowdata->>'partner';
 if host is null or split_part(coalesce(rowdata->>'url',''),'/',3)<>host or (rowdata->>'url') !~ '^https://[a-z0-9.-]+/[^[:space:]\\]*$' or not exists(select from beqva_magazin.refs where id=rowdata->>'product') or coalesce(rowdata->>'eurCents','') !~ '^[1-9][0-9]{0,7}$' then raise exception 'offer';end if;
 elsif k='commission' then
 if coalesce(rowdata->>'eurCents','') !~ '^-?[0-9]{1,9}$' or not exists(select from beqva_magazin.intake where kind='offer' and code=rowdata->>'offer') or nullif(rowdata->>'report','') is null then raise exception 'report';end if;
 end if;
 insert into beqva_magazin.intake(kind,code,payload) values(k,rowdata->>'code',rowdata-'approved'-'published');
 n:=n+1;
 end loop;
 return n;
end $$;
revoke all on function beqva_magazin.intake_batch(jsonb) from public,anon,authenticated;
