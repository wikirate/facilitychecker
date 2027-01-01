export const environment = {
  api: {
    url: `${import.meta.env.PUBLIC_SUPABASE_URL}/rest/v1/rpc`,
    key: import.meta.env.PUBLIC_SUPABASE_KEY,
    schema: 'tools'
  },
  wikirateUrl: 'https://wikirate.org'
};
