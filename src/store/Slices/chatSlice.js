import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getChatMessages,
  getUserChats,
  sendMessage,
  deleteMessage,
  createUserChat,
  createGroupChat,
  getGroupInfo,
  updateGroupName,
  deleteGroup,
  deleteOneOnOneChat,
  addParticipantToGroup,
  removeParticipantFromGroup,
  getAvailableUsers
} from '../../utils/Api';
import LocalStorage from '../../utils';

const initialState = {
   isConnected: false,
    openAddChat: false,
    loadingChats: false,
    loadingMessages: false,
    chats: [],
    messages: [],
    unreadMessages: [],
    isTyping: false,
    selfTyping: false,
    messageInput: "",
    localSearchQuery: "",
    attachedFiles: [],
    currentChat: LocalStorage.get('currentChat') || null,

  message:"",
  availableUsers: [],
  groupDetails: null,
  isLoading: false,
  loadingUsers: false,
  loadingGroup: false,
  error: null
};

// Async thunks
export const fetchChats = createAsyncThunk(
  "chat/fetchChats",
  async (_, { rejectWithValue }) => {
    try {
      const res = await getUserChats();
      return res.data.data; // assuming API returns { data: { data: [...] } }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch chats"
      );
    }
  }
);

export const fetchMessages = createAsyncThunk(
  "chat/fetchMessages",
  async (chatId, { rejectWithValue }) => {
    try {
      const res = await getChatMessages(chatId);
      return res.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch messages"
      );
    }
  }
);

export const sendNewMessage = createAsyncThunk(
  "chat/sendMessage",
  async ({ chatId, content, attachments }, { rejectWithValue }) => {
    try {
      const res = await sendMessage(chatId, content, attachments);
      return res.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to send message"
      );
    }
  }
);

export const deleteChatMessage = createAsyncThunk(
  "chat/deleteMessage",
  async ({ chatId, messageId }, { rejectWithValue }) => {
    try {
      const res = await deleteMessage(chatId, messageId);
      return { chatId, messageId };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete message"
      );
    }
  }
);

export const createNewUserChat = createAsyncThunk(
  'chat/createUserChat',
  async (userId, { rejectWithValue }) => {
    try {
      const res = await createUserChat(userId);
      //console.log(res.data.data)
      return res.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create chat');
    }
  }
);

export const createNewGroupChat = createAsyncThunk(
  'chat/createGroupChat',
  async ({ name, participants }, { rejectWithValue }) => {
    try {
      const res = await createGroupChat({ name, participants });
      //console.log(res.data.data)
      return res.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create group');
    }
  }
);

export const fetchGroupInfo = createAsyncThunk(
  'chat/fetchGroupInfo',
  async (chatId, { rejectWithValue }) => {
    try {
      const res = await getGroupInfo(chatId);
      //console.log(res.data.data)
      return res.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch group info');
    }
  }
);

export const updateGroupChatName = createAsyncThunk(
  'chat/updateGroupName',
  async ({ chatId, name }, { rejectWithValue }) => {
    try {
      const res = await updateGroupName(chatId, name);
      //console.log(res.data.data)
      return res.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update group name');
    }
  }
);

export const deleteGroupChat = createAsyncThunk(
  'chat/deleteGroup',
  async (chatId, { rejectWithValue }) => {
    try {
     const res = await deleteGroup(chatId);
      //console.log(res.data)
      return chatId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete group');
    }
  }
);

export const deleteUserChat = createAsyncThunk(
  'chat/deleteOneOnOneChat',
  async (chatId, { rejectWithValue }) => {
    try {
      const res = await deleteOneOnOneChat(chatId);
      //console.log(res.data.data)
      return chatId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete chat');
    }
  }
);

export const addGroupParticipant = createAsyncThunk(
  'chat/addParticipant',
  async ({ chatId, participantId }, { rejectWithValue }) => {
    try {
      const res = await addParticipantToGroup(chatId, participantId);
      //console.log(res.data.data)
      return res.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add participant');
    }
  }
);

export const removeGroupParticipant = createAsyncThunk(
  'chat/removeParticipant',
  async ({ chatId, participantId }, { rejectWithValue }) => {
    try {
      const res = await removeParticipantFromGroup(chatId, participantId);

      //console.log(res.data)
      return { chatId, participantId, participants: res.data.data.participants };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to remove participant');
    }
  }
);

export const fetchAvailableUsers = createAsyncThunk(
  'chat/fetchAvailableUsers',
  async (_, { rejectWithValue }) => {
    try {
      const res = await getAvailableUsers();
      //console.log(res.data.data)
      return res.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch users');
    }
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState,
    reducers: {
    setIsConnected(state, action) {
      state.isConnected = action.payload;
    },
    setOpenAddChat(state, action) {
      state.openAddChat = action.payload;
    },
    setSelfTyping(state, action) {
      state.selfTyping = action.payload;
    },
    setIsTyping(state, action) {
      state.isTyping = action.payload;
    },
    setMessageInput(state, action) {
      state.messageInput = action.payload;
    },
    setLocalSearchQuery(state, action) {
      state.localSearchQuery = action.payload;
    },
    setAttachedFiles(state, action) {
      state.attachedFiles = action.payload;
    },
    setCurrentChat(state, action) {
      state.currentChat = action.payload;
      if (action.payload) {
        LocalStorage.set("currentChat", action.payload);
      } else {
        LocalStorage.remove("currentChat");
      }
    },
    clearCurrentChat(state) {
      state.currentChat = null;
      LocalStorage.remove("currentChat");
    },
    // Called when a new message arrives via socket (outside of fetch/send thunks)
    addIncomingMessage(state, action) {
      const msg = action.payload;
      if (msg.chat === state.currentChat?._id) {
        state.messages.unshift(msg);
      } else {
        state.unreadMessages.unshift(msg);
      }
      // Update lastMessage on the relevant chat in state.chats
      const idx = state.chats.findIndex((c) => c._id === msg.chat);
      if (idx !== -1) {
        state.chats[idx].lastMessage = msg;
        state.chats[idx].updatedAt = msg.updatedAt;
        // move that chat to top
        const [updatedChat] = state.chats.splice(idx, 1);
        state.chats.unshift(updatedChat);
      }
    },
    // Called when a message was deleted via socket
    removeIncomingDeletedMessage(state, action) {
      const deletedMsg = action.payload;
      if (deletedMsg.chat === state.currentChat?._id) {
        state.messages = state.messages.filter((m) => m._id !== deletedMsg._id);
      } else {
        state.unreadMessages = state.unreadMessages.filter(
          (m) => m._id !== deletedMsg._id
        );
      }
      // If that was the lastMessage in the chat, we need to refetch or clear it.
      const chatIdx = state.chats.findIndex((c) => c._id === deletedMsg.chat);
      if (chatIdx !== -1 && state.chats[chatIdx].lastMessage?._id === deletedMsg._id) {
        // Remove lastMessage; the calling component or a listener can re-dispatch fetchMessages if needed.
        state.chats[chatIdx].lastMessage = null;
      }
    },
    addNewChat(state, action) {
      state.chats.unshift(action.payload);
    },
    removeChatFromList(state, action) {
      const chatId = action.payload;
      state.chats = state.chats.filter((c) => c._id !== chatId);
      if (state.currentChat?._id === chatId) {
        state.currentChat = null;
        LocalStorage.remove("currentChat");
      }
    },
    updateGroupNameInList(state, action) {
      const updatedChat = action.payload;
      const idx = state.chats.findIndex((c) => c._id === updatedChat._id);
      if (idx !== -1) {
        state.chats[idx] = updatedChat;
        if (state.currentChat?._id === updatedChat._id) {
          state.currentChat = updatedChat;
          LocalStorage.set("currentChat", updatedChat);
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch chats
         .addCase(fetchChats.pending, (state) => {
        state.loadingChats = true;
      })
      .addCase(fetchChats.fulfilled, (state, action) => {
        state.loadingChats = false;
        state.chats = action.payload || [];
      })
      .addCase(fetchChats.rejected, (state) => {
        state.loadingChats = false;
      })

      // fetchMessages
      .addCase(fetchMessages.pending, (state) => {
        state.loadingMessages = true;
        state.messages = [];
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.loadingMessages = false;
        state.messages = action.payload || [];
        // Clear any unreadMessages that belong to the current chat
        if (state.currentChat?._id) {
          state.unreadMessages = state.unreadMessages.filter(
            (m) => m.chat !== state.currentChat._id
          );
        }
      })
      .addCase(fetchMessages.rejected, (state) => {
        state.loadingMessages = false;
      })

      // sendNewMessage
      .addCase(sendNewMessage.pending, (state) => {
        // no loading flag needed here, but could set a separate “sending” flag
      })
      .addCase(sendNewMessage.fulfilled, (state, action) => {
        const newMsg = action.payload;
        state.messageInput = "";
        state.attachedFiles = [];
        // Prepend to messages
        state.messages.unshift(newMsg);
        // Update chat’s lastMessage
        const idx = state.chats.findIndex((c) => c._id === newMsg.chat);
        if (idx !== -1) {
          state.chats[idx].lastMessage = newMsg;
          state.chats[idx].updatedAt = newMsg.updatedAt;
          // move that chat to top
          const [updatedChat] = state.chats.splice(idx, 1);
          state.chats.unshift(updatedChat);
        }
      })
      .addCase(sendNewMessage.rejected, (state) => {
        // no change, maybe show alert elsewhere
      })

      // deleteChatMessageThunk
      .addCase(deleteChatMessage.pending, (state) => {
        // could set a deleting flag
      })
      .addCase(deleteChatMessage.fulfilled, (state, action) => {
        const { chatId, messageId } = action.payload;
        // Remove from messages if it was in currentChat
        if (state.currentChat?._id === chatId) {
          state.messages = state.messages.filter((m) => m._id !== messageId);
        } else {
          state.unreadMessages = state.unreadMessages.filter((m) => m._id !== messageId);
        }
        // If that was the lastMessage, null it out here; component can refetch if needed
        const idx = state.chats.findIndex((c) => c._id === chatId);
        if (
          idx !== -1 &&
          state.chats[idx].lastMessage?._id === messageId
        ) {
          state.chats[idx].lastMessage = null;
        }
      })
      .addCase(deleteChatMessage.rejected, (state) => {
        // no-op
      })
      // Create user chat
      .addCase(createNewUserChat.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createNewUserChat.fulfilled, (state, action) => {
        state.isLoading = false;
        // Check if chat already exists
        const exists = state.chats.some(chat => chat._id === action.payload._id);
        if (!exists) {
          state.chats.unshift(action.payload);
        }
      })
      .addCase(createNewUserChat.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Create group chat
      .addCase(createNewGroupChat.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createNewGroupChat.fulfilled, (state, action) => {
        state.isLoading = false;
        state.chats.unshift(action.payload);
      })
      .addCase(createNewGroupChat.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Fetch group info
      .addCase(fetchGroupInfo.pending, (state) => {
        state.loadingGroup = true;
      })
      .addCase(fetchGroupInfo.fulfilled, (state, action) => {
        state.loadingGroup = false;
        state.groupDetails = action.payload;
      })
      .addCase(fetchGroupInfo.rejected, (state, action) => {
        state.loadingGroup = false;
        state.error = action.payload;
      })
      
      // Update group name
      .addCase(updateGroupChatName.pending, (state) => {
        state.loadingGroup = true;
      })
      .addCase(updateGroupChatName.fulfilled, (state, action) => {
        state.loadingGroup = false;
        state.groupDetails = action.payload;
        // Update in chats list
        const chatIndex = state.chats.findIndex(chat => chat._id === action.payload._id);
        if (chatIndex !== -1) {
          state.chats[chatIndex] = action.payload;
        }
        // Update current chat if it's the same
        if (state.currentChat?._id === action.payload._id) {
          state.currentChat = action.payload;
          LocalStorage.set('currentChat', action.payload);
        }
      })
      .addCase(updateGroupChatName.rejected, (state, action) => {
        state.loadingGroup = false;
        state.error = action.payload;
      })
      
      // Delete group
      .addCase(deleteGroupChat.fulfilled, (state, action) => {
        const chatId = action.payload;
        state.chats = state.chats.filter(chat => chat._id !== chatId);
        if (state.currentChat?._id === chatId) {
          state.currentChat = null;
          LocalStorage.remove('currentChat');
        }
      })
      
      // Delete user chat
      .addCase(deleteUserChat.fulfilled, (state, action) => {
        const chatId = action.payload;
        state.chats = state.chats.filter(chat => chat._id !== chatId);
        if (state.currentChat?._id === chatId) {
          state.currentChat = null;
          LocalStorage.remove('currentChat');
        }
      })
      
      // Add group participant
      .addCase(addGroupParticipant.fulfilled, (state, action) => {
        state.groupDetails = action.payload;
        // Update in chats list
        const chatIndex = state.chats.findIndex(chat => chat._id === action.payload._id);
        if (chatIndex !== -1) {
          state.chats[chatIndex] = action.payload;
        }
      })
      
      // Remove group participant
      .addCase(removeGroupParticipant.fulfilled, (state, action) => {
        const { chatId, participants } = action.payload;
        if (state.groupDetails?._id === chatId) {
          state.groupDetails.participants = participants;
        }
        // Update in chats list
        const chatIndex = state.chats.findIndex(chat => chat._id === chatId);
        if (chatIndex !== -1) {
          state.chats[chatIndex].participants = participants;
        }
      })
      
      // Fetch available users
      .addCase(fetchAvailableUsers.pending, (state) => {
        state.loadingUsers = true;
      })
      .addCase(fetchAvailableUsers.fulfilled, (state, action) => {
        state.loadingUsers = false;
        state.availableUsers = action.payload || [];
      })
      .addCase(fetchAvailableUsers.rejected, (state, action) => {
        state.loadingUsers = false;
        state.error = action.payload;
      });
  }
});

export const {
  setIsConnected,
  setOpenAddChat,
  setSelfTyping,
  setIsTyping,
  setMessageInput,
  setLocalSearchQuery,
  setAttachedFiles,
  setCurrentChat,
  clearCurrentChat,
  addIncomingMessage,
  removeIncomingDeletedMessage,
  addNewChat,
  removeChatFromList,
  updateGroupNameInList,
} = chatSlice.actions;


export default chatSlice.reducer;


















/* reducers: {
    setCurrentChat: (state, action) => {
      state.currentChat = action.payload;
      LocalStorage.set('currentChat', action.payload);
    },
    setMessage: (state, action) => {
      state.message = action.payload;
    },
    setAttachedFiles: (state, action) => {
      state.attachedFiles = action.payload;
    },
    setLocalSearchQuery: (state, action) => {
      state.localSearchQuery = action.payload;
    },
    setOpenAddChat: (state, action) => {
      state.openAddChat = action.payload;
    },
    setIsTyping: (state, action) => {
      state.isTyping = action.payload;
    },
    setSelfTyping: (state, action) => {
      state.selfTyping = action.payload;
    },
    addUnreadMessage: (state, action) => {
      state.unreadMessages = [action.payload, ...state.unreadMessages];
    },
    clearUnreadMessages: (state, action) => {
      state.unreadMessages = state.unreadMessages.filter(
        msg => msg.chat !== action.payload
      );
    },
    addNewChat: (state, action) => {
      state.chats = [action.payload, ...state.chats];
    },
    removeChat: (state, action) => {
      state.chats = state.chats.filter(chat => chat._id !== action.payload);
      if (state.currentChat?._id === action.payload) {
        state.currentChat = null;
        LocalStorage.remove('currentChat');
      }
    },
    updateChat: (state, action) => {
      state.chats = state.chats.map(chat => 
        chat._id === action.payload._id ? action.payload : chat
      );
      if (state.currentChat?._id === action.payload._id) {
        state.currentChat = action.payload;
        LocalStorage.set('currentChat', action.payload);
      }
    },
    addMessage: (state, action) => {
      state.messages = [action.payload, ...state.messages];
    },
    removeMessage: (state, action) => {
      state.messages = state.messages.filter(
        msg => msg._id !== action.payload
      );
    },
    updateChatLastMessage: (state, action) => {
      const { chatId, message } = action.payload;
      const chatIndex = state.chats.findIndex(chat => chat._id === chatId);
      if (chatIndex !== -1) {
        state.chats[chatIndex].lastMessage = message;
        state.chats[chatIndex].updatedAt = message.updatedAt;
        // Move to top
        const chat = state.chats[chatIndex];
        state.chats.splice(chatIndex, 1);
        state.chats.unshift(chat);
      }
    },
    resetChatState: (state) => {
      Object.assign(state, initialState);
    }
  }, */


  /* export const { 
  setCurrentChat,
  setMessage,
  setAttachedFiles,
  setLocalSearchQuery,
  setOpenAddChat,
  setIsTyping,
  setSelfTyping,
  addUnreadMessage,
  clearUnreadMessages,
  addNewChat,
  removeChat,
  updateChat,
  addMessage,
  removeMessage,
  updateChatLastMessage,
  resetChatState
} = chatSlice.actions; */