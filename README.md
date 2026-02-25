# Aventura de Habitos

App de habitos para chicos, hecha con React + TypeScript + Tailwind + Zustand.

## Requisitos

- Node 20+
- pnpm o npm
- Proyecto de Supabase creado

## Configuracion local

1. Instalar dependencias:

```bash
pnpm install
```

2. Crear variables de entorno:

```bash
cp .env.example .env.local
```

3. Completar `.env.local`:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` o `VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY`
- `VITE_SUPABASE_APP_ID` (identificador de tu familia/app)

4. Ejecutar el schema SQL en Supabase:

- Abrir SQL Editor.
- Pegar y ejecutar: `supabase/schema.sql`.

5. Levantar app:

```bash
pnpm dev
```

## Que sincroniza en Supabase

- `app_snapshots`: estado completo de la app (seleccion de usuario, semanas, puntos).
- `weekly_goals`: premio y meta semanal por semana.
- `habit_events`: eventos por habito completado (base para panel remoto).
- `weekly_user_stats` (view): resumen semanal por usuario.

## Rutas

- `/`: app de seguimiento diario para chicos.
- `/admin`: dashboard para editar tareas, premio/meta semanal y ver estadisticas remotas.

## Scripts

- `pnpm dev`
- `pnpm build`
- `pnpm lint`
