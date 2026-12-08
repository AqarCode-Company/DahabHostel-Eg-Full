export const environment = {
  production: true,
  /** Same-origin: vercel.json rewrites /api/* to the API host, so an https page never calls http. */
  apiBaseUrl: '/api/v1',
  supabaseUrl: 'https://gckokgjotdwfhfxplbwj.supabase.co',
  supabaseAnonKey: 'sb_publishable_aqwyk2WyyYfQ9SZuH4pVZw_00uekq2f',
  /** Where the website's /images assets live; the API stores relative paths. */
  mediaBaseUrl: 'https://dahab-hostel.vercel.app',
};
