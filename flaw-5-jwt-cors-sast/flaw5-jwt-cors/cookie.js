// Token comes from "Authorization: Bearer ..." or from the "token" cookie
function readToken(req) {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7);
  const match = /(?:^|;\s*)token=([^;]+)/.exec(req.headers.cookie || '');
  return match ? match[1] : null;
}
module.exports = { readToken };
