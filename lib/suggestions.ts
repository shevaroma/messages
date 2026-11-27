import { User } from "@firebase/auth";

const getSuggestions = async (
  user: User,
  message: string,
): Promise<string[]> => {
  try {
    const response = await fetch("/api/suggestions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${await user.getIdToken()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });
    if (!response.ok) return [];
    const { suggestions } = await response.json();
    return Array.isArray(suggestions) ? suggestions : [];
  } catch {
    return [];
  }
};

export default getSuggestions;
