import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL || import.meta.env.BACKEND_URL,
  withCredentials: true,
  timeout: 120000,
});

apiClient.interceptors.response.use(
    res => res,
    async err => {
      const originalRequest = err.config;
  
      if (err.response?.status === 401 && 
          !originalRequest._retry  &&
          !originalRequest.url.includes("/users/refresh-token") ) {

        originalRequest._retry = true;
        try {
          await apiClient.post("/users/refresh-token");
          return apiClient(originalRequest);
        } catch (refreshErr) { 
          return Promise.reject(refreshErr);
        }
      } 
  
      return Promise.reject(err);
    }
  );

export default apiClient;


const loginUser = (data) => {
  return apiClient.post("/users/login", data);
};

const registerUser = (data) => {
  return apiClient.post("/users/register", data);
};

const logoutUser = () => {
  return apiClient.post("/users/logout");
};

const getAvailableUsers = () => {
  return apiClient.get("/chat/users");
};

const getUserChats = () => {
  return apiClient.get("/chat");
};

const createUserChat = (receiverId) => {
  return apiClient.post(`/chat/c/${receiverId}`);
};

const createGroupChat = (data) => {
  return apiClient.post("/chat/group", data);
};

const getGroupInfo = (chatId) => {
  return apiClient.get(`/chat/group/${chatId}`);
};

const updateGroupName = (chatId, name) => {
  return apiClient.patch(`/chat/group/${chatId}`, { name });
};

const deleteGroup = (chatId) => {
  return apiClient.delete(`/chat/group/${chatId}`);
};

const deleteOneOnOneChat = (chatId) => {
  return apiClient.delete(`/chat/remove/${chatId}`);
};

const addParticipantToGroup = (chatId, participantId) => {
  return apiClient.post(`/chat/group/${chatId}/${participantId}`);
};

const removeParticipantFromGroup = (chatId, participantId) => {
  return apiClient.delete(`/chat/group/${chatId}/${participantId}`);
};

const getChatMessages = (chatId) => {
  return apiClient.get(`/message/${chatId}`);
};

const sendMessage = (chatId, content, attachments) => {
  const formData = new FormData();
  if (content) {
    formData.append("content", content);
  }
  attachments?.forEach((file) => {
    formData.append("attachments", file);
  });
  return apiClient.post(`/message/${chatId}`, formData);
};

const deleteMessage = (chatId, messageId) => {
  return apiClient.delete(`/message/${chatId}/${messageId}`);
};

export {
  addParticipantToGroup,
  createGroupChat,
  createUserChat,
  deleteGroup,
  deleteOneOnOneChat,
  getAvailableUsers,
  getChatMessages,
  getGroupInfo,
  getUserChats,
  loginUser,
  logoutUser,
  registerUser,
  removeParticipantFromGroup,
  sendMessage,
  updateGroupName,
  deleteMessage,
};
