const admin = require("firebase-admin");
const User = require("../models/User");

function createAdminApp() {
  if (admin.apps.length) return;

  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
      privateKey,
    }),
  });
}

async function requireAuth(req, res, next) {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");
    if (!token) return res.status(401).json({ message: "Please log in first." });

    createAdminApp();
    const decodedToken = await admin.auth().verifyIdToken(token);
    const fallbackName = decodedToken.name || decodedToken.email?.split("@")[0] || "Peer user";
    req.firebaseUser = decodedToken;
    req.dbUser = await User.findOneAndUpdate(
      { firebaseUid: decodedToken.uid },
      {
        $set: { email: decodedToken.email || "", name: fallbackName },
        $setOnInsert: { firebaseUid: decodedToken.uid },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    next();
  } catch (error) {
    res.status(401).json({ message: "Your login session is invalid or has expired." });
  }
}

module.exports = requireAuth;
