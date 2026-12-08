/**
 * Supabase credentials, read once and checked.
 *
 * The public pages read their content from `app/_data/`, so a deployment
 * without Supabase values still renders. Only the pieces that really talk to
 * the database (forms, sign-in, storage) call this, and they get an error that
 * says what is missing instead of a stack trace from inside the client.
 */
export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    const missing = [
      !url && "NEXT_PUBLIC_SUPABASE_URL",
      !key && "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    ].filter(Boolean).join(" and ");
    throw new Error(
      `Supabase is not configured: ${missing} is not set. Copy .env.example to .env.local and fill both values to use the forms and sign-in. The public pages work without them.`
    );
  }

  return { url, key };
}
