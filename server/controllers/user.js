import auth from "../config/firebase-config.js";

export const getAllUsers = async (req, res) => {
  const maxResults = 10;
  let users = [];

  try {
    const userRecords = await auth.listUsers(maxResults);

    userRecords.users.forEach((user) => {
      const { uid, email, displayName, photoURL } = user;
      users.push({ uid, email, displayName, photoURL });
    });

    res.status(200).json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};

export const getUser = async (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    return res.status(400).json({ message: "User ID is required in URL params." });
  }

  console.log("Looking for user with UID:", userId);

  try {
    const userRecord = await auth.getUser(userId);
    const { uid, email, displayName, photoURL } = userRecord;

    res.status(200).json({ uid, email, displayName, photoURL });
  } catch (error) {
    if (error.code === "auth/user-not-found") {
      return res.status(404).json({ message: "User not found." });
    }
    console.error("Error fetching user:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};
