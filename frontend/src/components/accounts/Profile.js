import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { generateAvatar } from "../../utils/GenerateAvatar";

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function Profile() {
  const navigate = useNavigate();
  const { currentUser, updateUserProfile, setError, error } = useAuth();

  const [username, setUsername] = useState(currentUser?.displayName || "");
  const [avatars, setAvatars] = useState([]);
  const [selectedAvatar, setSelectedAvatar] = useState(undefined);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAvatars = async () => {
      try {
        const generatedAvatars = await generateAvatar();
        setAvatars(generatedAvatars);

        // Pre-select current avatar if it matches loosely by seed
        if (currentUser?.photoURL) {
          const seedFromCurrent = currentUser.photoURL.split("seed=")[1];
          const matchedIndex = generatedAvatars.findIndex((avatar) =>
            avatar.includes(seedFromCurrent)
          );
          if (matchedIndex !== -1) {
            setSelectedAvatar(matchedIndex);
          }
        }
      } catch (error) {
        console.error("Failed to load avatars", error);
        setError("Failed to load avatars");
      }
    };

    fetchAvatars();
  }, [currentUser?.photoURL, setError]);

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    if (selectedAvatar === undefined) {
      return setError("Please select an avatar");
    }

    try {
      setError("");
      setLoading(true);

      const profile = {
        displayName: username.trim(),
        photoURL: avatars[selectedAvatar],
      };

      // IMPORTANT: Call updateUserProfile with profile ONLY
      await updateUserProfile(profile);

      navigate("/");
    } catch (e) {
      console.error("Profile update failed", e);
      setError("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-full flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-4 text-3xl tracking-tight font-light dark:text-white">
            Pick an avatar
          </h2>
        </div>

        <form className="space-y-6" onSubmit={handleFormSubmit}>
          <div className="flex flex-wrap justify-center gap-3">
            {avatars.length > 0 ? (
              avatars.map((avatar, index) => (
                <div key={index} className="w-1/3 flex justify-center">
                  <img
                    alt={`Avatar ${index + 1}`}
                    className={classNames(
                      index === selectedAvatar
                        ? "ring-4 ring-blue-700 dark:ring-blue-500"
                        : "cursor-pointer hover:ring-4 hover:ring-blue-500",
                      "object-cover w-24 h-24 rounded-full transition duration-150 ease-in-out"
                    )}
                    src={avatar}
                    onClick={() => setSelectedAvatar(index)}
                  />
                </div>
              ))
            ) : (
              <p className="text-center w-full text-gray-500 dark:text-gray-400">
                Loading avatars...
              </p>
            )}
          </div>

          <div className="rounded-md shadow-sm">
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="appearance-none rounded-md relative block w-full px-3 py-2 placeholder-gray-500 bg-gray-50 border border-gray-300 text-gray-900 text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500 sm:text-sm"
              placeholder="Enter a Display Name"
              aria-label="Display Name"
            />
          </div>

          {/* Show error message if any */}
          {error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
            >
              {loading ? "Updating..." : "Update Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
