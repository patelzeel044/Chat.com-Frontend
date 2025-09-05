import {
  PaperAirplaneIcon,
  PaperClipIcon,
  XCircleIcon,
} from "@heroicons/react/20/solid";
import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import AddChatModal from "../components/chat/AddChatModal";
import ChatItem from "../components/chat/ChatItem";
import MessageItem from "../components/chat/MessageItem";
import Typing from "../components/chat/Typing";
import Input from "../components/Input";
import { useSocket } from "../context/SocketContext";
import {
  classNames,
  getChatObjectMetadata,
} from "../utils";

import {
  setIsConnected,
  setOpenAddChat,
  setIsTyping,
  setSelfTyping,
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
  fetchChats,
  fetchMessages,
  sendNewMessage,
  deleteChatMessage as deleteChatMessageThunk,
} from "../store/Slices/chatSlice";
import { userLogout } from '../store/Slices/authSlice';
import ProfileMenu from "../components/ProfileMenu";
import { useNavigate } from "react-router-dom";

const CONNECTED_EVENT = "connected";
const DISCONNECT_EVENT = "disconnect";
const JOIN_CHAT_EVENT = "joinChat";
const NEW_CHAT_EVENT = "newChat";
const TYPING_EVENT = "typing";
const STOP_TYPING_EVENT = "stopTyping";
const MESSAGE_RECEIVED_EVENT = "messageReceived";
const LEAVE_CHAT_EVENT = "leaveChat";
const UPDATE_GROUP_NAME_EVENT = "updateGroupName";
const MESSAGE_DELETE_EVENT = "messageDeleted";

const ChatPage = () => {
  const dispatch = useDispatch();
  const { userData: user } = useSelector(state => state.auth);
  const { socket } = useSocket();
  const typingTimeoutRef = useRef(null);
  const navigate = useNavigate()

  const {
    isConnected,
    openAddChat,
    loadingChats,
    loadingMessages,
    chats,
    messages,
    unreadMessages,
    isTyping,
    selfTyping,
    messageInput,
    localSearchQuery,
    attachedFiles,
    currentChat,
  } = useSelector((state) => state.chat);

  const handleLogout = async() => {
    console.log(socket.id)
      if (socket) socket.disconnect();
      await dispatch(userLogout());
      navigate('/login');
    };

  useEffect(() => {
    dispatch(fetchChats());

    // If there was a stored currentChat in localStorage, `state.chat.currentChat` is already set by initialState.
    // Now, re-join that chat room on the socket and fetch messages:
    if (currentChat?._id && socket) {
      socket.emit(JOIN_CHAT_EVENT, currentChat._id);
      dispatch(fetchMessages(currentChat._id));
    }
  }, [dispatch, currentChat?._id, socket]);

  // === Socket event listeners ===
  useEffect(() => {
    if (!socket) return;

    const onConnect = () => dispatch(setIsConnected(true));
    const onDisconnect = () => dispatch(setIsConnected(false));
    const handleOnSocketTyping = (chatId) => {
    if (chatId === currentChat?._id) {
        dispatch(setIsTyping(true));
      }
    };
    const handleOnSocketStopTyping = (chatId) => {
      if (chatId === currentChat?._id) {
        dispatch(setIsTyping(false));
      }
    };
    const onMessageReceived = (message) => {
      dispatch(addIncomingMessage(message));
    };
    const onNewChat = (chat) => {
      dispatch(addNewChat(chat));
    };
    const onChatLeave = (chat) => {
      dispatch(removeChatFromList(chat._id));
    };
    const onGroupNameChange = (chat) => {
      dispatch(updateGroupNameInList(chat));
    };
    const onMessageDelete = (message) => {
      dispatch(removeIncomingDeletedMessage(message));
    };

    socket.on(CONNECTED_EVENT, onConnect);
    socket.on(DISCONNECT_EVENT, onDisconnect);
    socket.on(TYPING_EVENT, handleOnSocketTyping);
    socket.on(STOP_TYPING_EVENT, handleOnSocketStopTyping);
    socket.on(MESSAGE_RECEIVED_EVENT, onMessageReceived);
    socket.on(NEW_CHAT_EVENT, onNewChat);
    socket.on(LEAVE_CHAT_EVENT, onChatLeave);
    socket.on(UPDATE_GROUP_NAME_EVENT, onGroupNameChange);
    socket.on(MESSAGE_DELETE_EVENT, onMessageDelete);

    return () => {
      socket.off(CONNECTED_EVENT, onConnect);
      socket.off(DISCONNECT_EVENT, onDisconnect);
      socket.off(TYPING_EVENT, handleOnSocketTyping);
      socket.off(STOP_TYPING_EVENT, handleOnSocketStopTyping);
      socket.off(MESSAGE_RECEIVED_EVENT, onMessageReceived);
      socket.off(NEW_CHAT_EVENT, onNewChat);
      socket.off(LEAVE_CHAT_EVENT, onChatLeave);
      socket.off(UPDATE_GROUP_NAME_EVENT, onGroupNameChange);
      socket.off(MESSAGE_DELETE_EVENT, onMessageDelete);
    };
  }, [dispatch, socket, currentChat?._id]);


  const handleOnMessageChange = (e) => {
    const newVal = e.target.value;
    dispatch(setMessageInput(newVal));

    if (!socket || !isConnected || !currentChat?._id) return;

    if (!selfTyping) {
      dispatch(setSelfTyping(true));
      socket.emit(TYPING_EVENT, currentChat._id);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // after 3s of no key event, emit stopTyping
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit(STOP_TYPING_EVENT, currentChat._id);
      dispatch(setSelfTyping(false));
    }, 3000);
  };

  const handleSendMessage = async () => {
    if (!currentChat?._id || !socket) return;
    socket.emit(STOP_TYPING_EVENT, currentChat._id);

    dispatch(
      sendNewMessage({
        chatId: currentChat._id,
        content: messageInput,
        attachments: attachedFiles,
      })
    );
  };

  const handleDeleteMessage = (msg) => {
    dispatch(deleteChatMessageThunk({ chatId: msg.chat, messageId: msg._id }));
  };

  const handleChatClick = (chat) => {
    if (currentChat?._id === chat._id) return;
    dispatch(setCurrentChat(chat));
    if (socket) {
      socket.emit(JOIN_CHAT_EVENT, chat._id);
    }
    dispatch(fetchMessages(chat._id));
    dispatch(setMessageInput("")); // clear input
  };

  return (
    <>
      <AddChatModal
        open={openAddChat}
        onClose={() => {
          dispatch(setOpenAddChat(false));
        }}
        onSuccess={() => {
          dispatch(fetchChats());
        }}
      />

      <div className="w-full justify-between items-stretch h-screen flex flex-shrink-0">
        <div className="w-1/3 relative ring-white overflow-y-auto px-4">
          <div className="z-10 w-full sticky top-0 bg-dark py-4 flex justify-between items-center gap-4">
            <ProfileMenu avatar={user?.avatar?.url} logout={handleLogout}/>

            <Input
              placeholder="Search user or group..."
              value={localSearchQuery}
              onChange={(e) =>
                dispatch(setLocalSearchQuery(e.target.value.toLowerCase()))
              }
            />
            <button
              onClick={() => dispatch(setOpenAddChat(true))}
              className="rounded-xl border-none bg-primary text-white py-4 px-5 flex flex-shrink-0"
            >
              + Add chat
            </button>
          </div>

          {loadingChats ? (
            <div className="flex justify-center items-center h-[calc(100%-88px)]">
              <Typing />
            </div>
          ) : (
            [...chats]
              .filter((chat) =>
                localSearchQuery
                  ? getChatObjectMetadata(chat, user)
                      .title?.toLocaleLowerCase()
                      ?.includes(localSearchQuery)
                  : true
              )
              .map((chat) => (
                <ChatItem
                  key={chat._id}
                  chat={chat}
                  isActive={chat._id === currentChat?._id}
                  unreadCount={
                    unreadMessages.filter((n) => n.chat === chat._id).length
                  }
                  onClick={() => handleChatClick(chat)}
                />
              ))
          )}
        </div>

        {/* -------- Right Panel: Messages and Input -------- */}
        <div className="w-2/3 border-l-[0.1px] border-secondary">
          {currentChat?._id ? (
            <>
              <div className="p-4 sticky top-0 bg-dark z-20 flex justify-between items-center w-full border-b-[0.1px] border-secondary">
                <div className="flex justify-start items-center w-max gap-3">
                  {currentChat.isGroupChat ? (
                    <div className="w-12 relative h-12 flex-shrink-0 flex justify-start items-center flex-nowrap">
                      {currentChat.participants.slice(0, 3).map((participant, i) => (
                        <img
                          key={participant._id}
                          src={participant.avatar.url}
                          className={classNames(
                            "w-9 h-9 border-[1px] border-white rounded-full absolute outline outline-4 outline-dark",
                            i === 0
                              ? "left-0 z-30"
                              : i === 1
                              ? "left-2 z-20"
                              : i === 2
                              ? "left-4 z-10"
                              : ""
                          )}
                        />
                      ))}
                    </div>
                  ) : (
                    <img
                      className="h-14 w-14 rounded-full flex flex-shrink-0 object-cover"
                      src={getChatObjectMetadata(currentChat, user).avatar}
                    />
                  )}
                  <div>
                    <p className="font-bold">
                      {getChatObjectMetadata(currentChat, user).title}
                    </p>
                    <small className="text-zinc-400">
                      {getChatObjectMetadata(currentChat, user).description}
                    </small>
                  </div>
                </div>
              </div>

              <div
                className={classNames(
                  "p-8 overflow-y-auto flex flex-col-reverse gap-6 w-full",
                  attachedFiles.length > 0
                    ? "h-[calc(100vh-336px)]"
                    : "h-[calc(100vh-176px)]"
                )}
                id="message-window"
              >
                {loadingMessages ? (
                  <div className="flex justify-center items-center h-[calc(100%-88px)]">
                    <Typing />
                  </div>
                ) : (
                  <>
                    {isTyping ? <Typing /> : null}
                    {messages.map((msg) => (
                      <MessageItem
                        key={msg._id}
                        isOwnMessage={msg.sender?._id === user?._id}
                        isGroupChatMessage={currentChat.isGroupChat}
                        message={msg}
                        deleteChatMessage={handleDeleteMessage}
                      />
                    ))}
                  </>
                )}
              </div>

              {attachedFiles.length > 0 && (
                <div className="grid gap-4 grid-cols-5 p-4 justify-start max-w-fit">
                  {attachedFiles.map((file, i) => (
                    <div
                      key={i}
                      className="group w-32 h-32 relative aspect-square rounded-xl cursor-pointer"
                    >
                      <div className="absolute inset-0 flex justify-center items-center w-full h-full bg-black/40 group-hover:opacity-100 opacity-0 transition-opacity ease-in-out duration-150">
                        <button
                          onClick={() => {
                            const updated = attachedFiles.filter((_, ind) => ind !== i);
                            dispatch(setAttachedFiles(updated));
                          }}
                          className="absolute -top-2 -right-2"
                        >
                          <XCircleIcon className="h-6 w-6 text-white" />
                        </button>
                      </div>
                      <img
                        className="h-full rounded-xl w-full object-cover"
                        src={URL.createObjectURL(file)}
                        alt="attachment"
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="sticky top-full p-4 flex justify-between items-center w-full gap-2 border-t-[0.1px] border-secondary">
                <input
                  hidden
                  id="attachments"
                  type="file"
                  value=""
                  multiple
                  max={5}
                  onChange={(e) => {
                    if (e.target.files) {
                      dispatch(setAttachedFiles(Array.from(e.target.files)));
                    }
                  }}
                />
                <label
                  htmlFor="attachments"
                  className="p-4 rounded-full bg-dark hover:bg-secondary"
                >
                  <PaperClipIcon className="w-6 h-6" />
                </label>

                <Input
                  placeholder="Message"
                  value={messageInput}
                  onChange={handleOnMessageChange}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSendMessage();
                    }
                  }}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!messageInput && attachedFiles.length <= 0}
                  className="p-4 rounded-full bg-dark hover:bg-secondary disabled:opacity-50"
                >
                  <PaperAirplaneIcon className="w-6 h-6" />
                </button>
              </div>
            </>
          ) : (
            <div className="w-full h-full flex justify-center items-center">
              No chat selected
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ChatPage;
