import auth from "../config/firebase-config.js";

// HTTP Middleware
export const VerifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    const decodeValue = await auth.verifyIdToken(token);

    if (!decodeValue) {
      return res.status(403).json({ message: "Invalid token" });
    }

    req.user = decodeValue;
    next();
  } catch (e) {
    console.error("VerifyToken Error:", e.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// Socket.IO Middleware
export const VerifySocketToken = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error("No token provided"));
    }

    const decodeValue = await auth.verifyIdToken(token);

    if (!decodeValue) {
      return next(new Error("Invalid token"));
    }

    socket.user = decodeValue;
    next();
  } catch (e) {
    console.error("VerifySocketToken Error:", e.message);
    next(new Error("Internal Server Error"));
  }
};
