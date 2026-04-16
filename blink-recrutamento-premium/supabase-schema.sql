-- Projeto: Blink Recrutamento Premium
-- Execute este SQL no SQL Editor do Supabase.

create extension if not exists pgcrypto;

create table if not exists public.candidatos_blink (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  telefone text not null,
  cidade text not null,
  disponibilidade_imediata text not null check (disponibilidade_imediata in ('Sim', 'Não')),
  modelo_contratacao text not null default 'PJ',
  status text not null default 'Em análise',
  created_at timestamptz not null default now()
);

alter table public.candidatos_blink enable row level security;

-- Inserção pública para a landing page
create policy if not exists "Landing pode inserir candidatos"
on public.candidatos_blink
for insert
to anon, authenticated
with check (true);

-- Apenas usuários autenticados podem ler candidatos
create policy if not exists "Painel autenticado pode ler candidatos"
on public.candidatos_blink
for select
to authenticated
using (true);

-- Apenas usuários autenticados podem atualizar status
create policy if not exists "Painel autenticado pode atualizar candidatos"
on public.candidatos_blink
for update
to authenticated
using (true)
with check (true);
