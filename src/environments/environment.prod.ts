export const environment = {
  production: true,
  api: {
    // TODO: switch to the production API URL and key before releasing to main
    url: 'https://staging-data.wikirate.org/rest/v1/rpc',
    // Publishable key: safe to expose in the browser
    key: '',
    schema: 'tools'
  },
  wikirateUrl: 'https://wikirate.org'
};
