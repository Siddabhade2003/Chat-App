const generateDiceBearAvatar = (seed, style = "bottts") => {
  // Use PNG format instead of SVG for better browser img compatibility
  return `https://api.dicebear.com/7.x/${style}/png?seed=${encodeURIComponent(seed)}`;
};

const randomSeed = () => Math.random().toString(36).substring(2, 10);

export const generateAvatar = async () => {
  const avatars = [];

  for (let i = 0; i < 6; i++) {
    avatars.push(generateDiceBearAvatar(randomSeed()));
  }

  return avatars;
};
