export default function getPageSecurely (req, res, next) {
  // don't show page if you're not logged in
  if (!res.locals.userId) {
    return res.redirect('/user/login?' + encodeURIComponent(req.originalUrl));
  }
  next(); // rely on express.static to serve the file
}
