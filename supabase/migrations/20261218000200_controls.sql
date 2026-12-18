create or replace function public.academy_submit(full_name text, version_number integer, object_path text) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); payload jsonb; item jsonb; j integer; submission uuid; seed integer; k integer; expected jsonb;
 solutions constant jsonb := '[[[4,860,510],[1020,-484,536],[1992,180,46],[21,88,216],[320,-80,620],[31,36,400],[13.333333333333334,5,135],[-45,756,-486.4000000000001,79.31844888366628]],[[4,870,520],[1040,-488,552],[2004,180,47],[22,83,334],[330,-70,630],[32,37,400],[13.333333333333334,5,145],[-40,864,-441.5999999999999,77.88753799392097]],[[4,880,530],[1060,-492,568],[2016,180,48],[23,78,454],[340,-60,640],[33,38,400],[13.333333333333334,5,155],[-35,974,-395.60000000000036,76.5117994100295]],[[4,890,540],[1080,-496,584],[2028,180,49],[24,74,576],[350,-50,650],[34,39,400],[13.333333333333334,5,165],[-30,1086,-348.40000000000055,75.18796992481202]],[[4,900,550],[1100,-500,600],[2040,180,50],[25,70,700],[360,-40,660],[35,40,400],[13.333333333333334,5,175],[-25,1200,-300,73.91304347826087]],[[4,910,560],[1120,-504,616],[2052,180,51],[26,67,826],[370,-30,670],[36,41,400],[13.333333333333334,5,185],[-20,1316,-250.39999999999964,72.684246112238]],[[4,920,570],[1140,-508,632],[2064,180,52],[27,64,954],[380,-20,680],[37,42,400],[13.333333333333334,5,195],[-15,1434,-199.60000000000036,71.49901380670612]],[[4,930,580],[1160,-512,648],[2076,180,53],[28,61,1084],[390,-10,690],[38,43,400],[13.333333333333334,5,205],[-10,1554,-147.60000000000036,70.35497281739687]],[[4,940,590],[1180,-516,664],[2088,180,54],[29,59,1216],[400,0,700],[39,44,400],[13.333333333333334,5,215],[-5,1676,-94.40000000000055,69.24992219109866]],[[4,950,600],[1200,-520,680],[2100,180,55],[30,56,1350],[410,10,710],[40,45,400],[13.333333333333334,5,225],[0,1800,-40,68.18181818181819]],[[4,960,610],[1220,-524,696],[2112,180,56],[31,54,1486],[420,20,720],[41,46,400],[13.333333333333334,5,235],[5,1926,15.599999999999454,67.14876033057851]],[[4,970,620],[1240,-528,712],[2124,180,57],[32,52,1624],[430,30,730],[42,47,400],[13.333333333333334,5,245],[10,2054,72.40000000000055,66.14897900488927]],[[4,980,630],[1260,-532,728],[2136,180,58],[33,50,1764],[440,40,740],[43,48,400],[13.333333333333334,5,255],[15,2184,130.39999999999964,65.18082422203533]],[[4,990,640],[1280,-536,744],[2148,180,59],[34,49,1906],[450,50,750],[44,49,400],[13.333333333333334,5,265],[20,2316,189.59999999999945,64.24275560415528]],[[4,1000,650],[1300,-540,760],[2160,180,60],[35,47,2050],[460,60,760],[45,50,400],[13.333333333333334,5,275],[25,2450,250,63.333333333333336]],[[4,1010,660],[1320,-544,776],[2172,180,61],[36,46,2196],[470,70,770],[46,51,400],[13.333333333333334,5,285],[30,2586,311.59999999999945,62.4512099921936]],[[4,1020,670],[1340,-548,792],[2184,180,62],[37,44,2344],[480,80,780],[47,52,400],[13.333333333333334,5,295],[35,2724,374.40000000000055,61.59512319024638]]]';
 cash constant jsonb := '[13238.095238095237,12819.047619047618,12418.69679684072,13076.428571428574,13122.142857142857,12390.714285714284,12389.047619047622,13181.42857142857,13035.78947368421,13022.119350592364,12981.666666666666,13675,13293.259423503327,12497.827050997783,12764.634146341463,13404.971175166296,12916.42857142857]';
begin
 select draft into payload from public.academy_progress where student=u and revision=version_number for update;
 if payload is null then raise exception 'revision_conflict'; end if;
 if not exists(select from auth.users where id=u and email_confirmed_at is not null and is_anonymous is false) then raise exception 'email_required'; end if;
 if not exists(select from storage.objects where bucket_id='academy-work' and name=object_path and split_part(name,'/',1)=u::text and (metadata->>'size')::bigint>0) then raise exception 'missing_file'; end if;
 for j in 0..5 loop
 item:=payload->'core'->j::text;
 if item->'pass' is distinct from 'true'::jsonb or length(trim(coalesce(item->>'draft','')))<40 or length(trim(coalesce(item->>'revision','')))<40 or item->>'draft'=item->>'revision' or trim(item->>'control') is distinct from (array['17','140','30','615','92','2'])[j+1] then raise exception 'core_incomplete'; end if;
 end loop;
 seed:=(payload->>'seed')::integer;
 if seed is null or seed not between 0 and 16 then raise exception 'seed';end if;
 for j in 0..7 loop
 item:=payload->'labs'->j::text;
 if item->'pass' is distinct from 'true'::jsonb or jsonb_typeof(item->'nums') is distinct from 'array' or jsonb_array_length(item->'nums')<2 or length(trim(coalesce(item->>'memo','')))<60 or length(trim(coalesce(item->>'audit','')))<40 or length(trim(coalesce(item->>'ask','')))<35 or length(trim(coalesce(item->>'reply','')))<30 or length(trim(coalesce(item->>'retry','')))<30 or length(trim(coalesce(item->>'change','')))<30 then raise exception 'lab_incomplete'; end if;
 expected:=solutions->seed->j;
 if jsonb_array_length(item->'nums')<>jsonb_array_length(expected) then raise exception 'missing_numbers';end if;
 for k in 0..jsonb_array_length(expected)-1 loop
 if item->'nums'->>k is null or abs(replace(item->'nums'->>k,',','.')::numeric-(expected->>k)::numeric)>0.00501 then raise exception 'incorrect_number';end if;
 end loop;
 if j=6 and jsonb_array_length(item->'forecasts') is distinct from 3 then raise exception 'forecast';end if;
 end loop;
 if payload#>>'{ml,cash}' is null or abs(replace(payload#>>'{ml,cash}',',','.')::numeric-(cash->>seed)::numeric)>=0.01 then raise exception 'cash';end if;
 if payload#>'{ml,pass}' is distinct from 'true'::jsonb or length(trim(coalesce(payload#>>'{ml,explain}','')))<100 then raise exception 'ml_incomplete'; end if;
 insert into public.academy_attempts(student,holder,work,attachment) values(u,trim(full_name),payload,object_path) returning id into submission;
 return submission;
end $$;
