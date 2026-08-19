// Dynamic config on top of app.json: the web base path is a DEPLOYMENT
// detail, not a product default. Exports serve from the domain root unless
// CRM_BASE_URL is set (e.g. the portfolio demo deploys under /crm via
// `npm run deploy:crm`). Buyers deploying at their own root need nothing.
module.exports = ({ config }) => {
  const baseUrl = process.env.CRM_BASE_URL;
  if (!baseUrl) return config;
  return {
    ...config,
    experiments: { ...config.experiments, baseUrl },
  };
};
