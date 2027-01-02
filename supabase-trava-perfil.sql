-- BankFlow: trava os campos sensíveis do perfil. Rodar uma vez no SQL Editor do Supabase; repetir não faz mal.
--
-- A regra do banco deixa cada pessoa editar a própria linha em profiles, e isso inclui papel, plano e créditos.
-- Este gatilho devolve esses campos ao valor anterior quando quem grava é o navegador (anon ou authenticated).
-- O servidor (service_role) e o SQL Editor continuam podendo mudar tudo.
begin;

create or replace function public.trava_perfil() returns trigger
language plpgsql set search_path = '' as $$
declare
  seguro jsonb := tg_argv[0]::jsonb;
  campo text;
  volta jsonb := '{}'::jsonb;
begin
  if current_user not in ('anon', 'authenticated') then return new; end if;
  if tg_op = 'INSERT' then
    return jsonb_populate_record(new, seguro);
  end if;
  for campo in select jsonb_object_keys(seguro) loop
    if to_jsonb(old) ? campo then volta := volta || jsonb_build_object(campo, to_jsonb(old) -> campo); end if;
  end loop;
  return jsonb_populate_record(new, volta);
end $$;

drop trigger if exists trava_perfil on public.profiles;
create trigger trava_perfil before insert or update on public.profiles
  for each row execute function public.trava_perfil('{"plan_slug": "inicial", "trial_ends_at": null, "is_demo": false}');

-- Apagar a própria linha também não: a exclusão da conta passa pelo servidor.
revoke delete, truncate on public.profiles from anon, authenticated;

commit;

-- Conferência: deve aparecer uma linha com trava_perfil.
select tgname from pg_trigger where tgrelid = 'public.profiles'::regclass and not tgisinternal;
