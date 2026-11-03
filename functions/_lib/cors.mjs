// The Android and iOS apps, whose pages are served from these local origins.
export const APP_ORIGINS = ['https://localhost', 'capacitor://localhost'];
export const cors = origin => (APP_ORIGINS.includes(origin) ? { 'access-control-allow-origin': origin, vary: 'origin' } : {});
export const allowed = request => {
  const origin = request.headers.get('origin');
  return origin === new URL(request.url).origin || APP_ORIGINS.includes(origin);
};
export const json = (obj, origin, status = 200, headers = {}) => new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json', ...cors(origin), ...headers } });
export function onRequestOptions({ request }) {
  const origin = request.headers.get('origin');
  return new Response(null, { status: 204, headers: { ...cors(origin), 'access-control-allow-methods': 'GET, POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' } });
}
