
export const classNames = (...className) => {
  return className.filter(Boolean).join(" ");
};

export const isBrowser = typeof window !== "undefined";

export const getChatObjectMetadata = (chat, loggedInUser) => {
  const lastMessage = chat.lastMessage?.content
    ? chat.lastMessage?.content
    : chat.lastMessage
    ? `${chat.lastMessage?.attachments?.length} attachment${
        chat.lastMessage.attachments.length > 1 ? "s" : ""
      }`
    : "No messages yet";

  if (chat.isGroupChat) {
    return {
      avatar: "https://via.placeholder.com/100x100.png",
      title: chat.name,
      description: `${chat.participants.length} members in the chat`,
      lastMessage: chat.lastMessage
        ? chat.lastMessage?.sender?.username + ": " + lastMessage
        : lastMessage,
    };
  } else {
    const participant = chat.participants.find(
      (p) => p._id !== loggedInUser?._id
    );
    return {
      avatar: participant?.avatar.url,
      title: participant?.username,
      description: participant?.email,
      lastMessage,
    };
  }
};


const LocalStorage = {
  // Get item from localStorage and parse it as JSON
  get: (key) => {
    const value = localStorage.getItem(key);
    try {
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error(`Error parsing localStorage item "${key}":`, error);
      return value;
    }
  },

  // Set item in localStorage after stringifying it
  set: (key, value) => {
    try {
      const valueToStore = typeof value === 'string' ? value : JSON.stringify(value);
      localStorage.setItem(key, valueToStore);
    } catch (error) {
      console.error(`Error storing to localStorage key "${key}":`, error);
    }
  },

  // Remove item from localStorage
  remove: (key) => {
    localStorage.removeItem(key);
  },

  // Clear all items from localStorage
  clear: () => {
    localStorage.clear();
  }
};

export default LocalStorage;