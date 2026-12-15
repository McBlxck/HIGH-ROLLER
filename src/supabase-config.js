/* ────────────────────────────────────────────────────────────────
   HIGH ROLLER — Supabase configuration
   ────────────────────────────────────────────────────────────────
   These values are PUBLIC by design: the publishable (anon) key is
   meant to be shipped in the frontend. Access is controlled by Row
   Level Security in the database (see supabase/schema.sql).

   NEVER put the service_role / secret key in this file or anywhere
   in the frontend.
   ──────────────────────────────────────────────────────────────── */

window.HIGHROLLER_SUPABASE = {
  url: 'https://voyzycmxdeyoojlrxgaa.supabase.co',
  key: 'sb_publishable_de834ZxJl1S0PZB1PT4tHw_qpF-eJFe',
};
