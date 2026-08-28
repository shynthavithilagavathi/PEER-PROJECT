// Firebase does signup and login in the browser. This controller simply returns
// the MongoDB profile that authMiddleware created or updated from the Firebase token.
function currentUser(req, res) {
  res.json(req.dbUser);
}

module.exports = { currentUser };
