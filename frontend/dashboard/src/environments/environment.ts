/**
 * Compile-time defaults. At runtime assets/runtime-config.json overrides any key
 * it sets, so a build can be pointed at another API or Supabase project without
 * being rebuilt.
 */
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:5084/api/v1',
  supabaseUrl: 'https://gckokgjotdwfhfxplbwj.supabase.co',
  supabaseAnonKey: 'sb_publishable_aqwyk2WyyYfQ9SZuH4pVZw_00uekq2f',
  /** Where the website's /images assets live; the API stores relative paths. */
  mediaBaseUrl: 'https://dahab-hostel.vercel.app',
};
