export function requireJsonBody(req, res, next) {
  if (req.body === undefined) {
    return res.status(400).json({ message: "A JSON request body is required." });
  }
  return next();
}
