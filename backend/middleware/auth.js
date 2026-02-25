const jwt = require("jsonwebtoken");

module.exports = function (req, res, next) {
  try {
    const header = req.headers.authorization; // "Bearer token"
    if (!header) return res.status(401).json("No token");

    const token = header.split(" ")[1];
    if (!token) return res.status(401).json("Invalid token");

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;

    next();
  } catch (err) {
    return res.status(401).json("Token invalid");
  }
};