export default function redirectIfLoggedOut (req, res, next) {
  if (!res.locals.userId) { return res.redirect('/user/login?' + encodeURIComponent(req.originalUrl)); }
  next();
}
