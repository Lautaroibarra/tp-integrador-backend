const requireRole = (role) => (req, res, next) => {
  const userLogged = req.userLogged

  if (!userLogged) {
    return res.status(401).json({ success: false, error: "Unauthorized" })
  }

  if (userLogged.role !== role) {
    return res.status(403).json({ success: false, error: "Forbidden: insufficient permissions" })
  }

  next()
}

export { requireRole }
