-- Security Advisor: public.rls_auto_enable() es SECURITY DEFINER y quedaba expuesta
-- por la API (/rpc). Es la función del event trigger que activa RLS en tablas nuevas;
-- el trigger la sigue ejecutando sin el privilegio EXECUTE. Si no existe, no hace nada.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end
$$;
