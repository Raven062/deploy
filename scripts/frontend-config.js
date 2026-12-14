// The frontend image wraps jq output in a single assignment. Never run the script.
export function parseFrontendConfig(text) {
  const assignment = /^\s*window\.(?:__APP_CONFIG__|APP_CONFIG)\s*=\s*(\{[\s\S]*\})\s*;?\s*$/.exec(
    text
  );
  if (!assignment) throw new Error('Invalid frontend config.js assignment');

  let config;
  try {
    config = JSON.parse(assignment[1]);
  } catch {
    throw new Error('Invalid JSON in frontend config.js');
  }

  const network = config.network ?? config.NETWORK;
  const apiBase = config.apiBase ?? config.API_BASE ?? config.apiUrl;
  return {
    network: typeof network === 'string' ? network : null,
    apiBase: typeof apiBase === 'string' ? apiBase : null,
  };
}
