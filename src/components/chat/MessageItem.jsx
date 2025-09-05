import {
  ArrowDownTrayIcon,
  EllipsisVerticalIcon,
  MagnifyingGlassPlusIcon,
  PaperClipIcon,
  TrashIcon,
  XMarkIcon,
} from "@heroicons/react/20/solid";
import moment from "moment";
import { useState, useRef, useEffect } from "react";
import { classNames } from "../../utils";

const MessageItem = ({ message, isOwnMessage, isGroupChatMessage, deleteChatMessage }) => {
  const [resizedImage, setResizedImage] = useState(null);
  const [openOptions, setOpenOptions] = useState(false);
  const optionsRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (optionsRef.current && !optionsRef.current.contains(event.target)) {
        setOpenOptions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      {resizedImage && (
        <div className="h-full z-40 p-8 overflow-hidden w-full absolute inset-0 bg-black/70 flex justify-center items-center">
          <XMarkIcon
            className="absolute top-5 right-5 w-9 h-9 text-white cursor-pointer"
            onClick={() => setResizedImage(null)}
          />
          <img
            className="w-full h-full object-contain"
            src={resizedImage}
            alt="chat image"
          />
        </div>
      )}

      <div
        className={classNames(
          "flex justify-start items-end gap-3 max-w-lg",
          isOwnMessage ? "ml-auto" : ""
        )}
      >
        <img
          src={message.sender?.avatar.url}
          className={classNames(
            "h-7 w-7 object-cover rounded-full flex flex-shrink-0",
            isOwnMessage ? "order-2" : "order-1"
          )}
        />

        <div
          className={classNames(
            "p-4 rounded-3xl flex flex-col cursor-pointer group hover:bg-secondary",
            isOwnMessage
              ? "order-1 rounded-br-none bg-primary"
              : "order-2 rounded-bl-none bg-secondary"
          )}
        >
          {isGroupChatMessage && !isOwnMessage && (
            <p
              className={classNames(
                "text-xs font-semibold mb-2",
                ["text-success", "text-danger"][message.sender.username.length % 2]
              )}
            >
              {message.sender?.username}
            </p>
          )}

          {/* Attachments Section */}
          {message?.attachments?.length > 0 && (
            <div>
              {isOwnMessage && (
                <div className="relative inline-block" ref={optionsRef}>
                  <button
                    className="self-center p-1 options-button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenOptions((prev) => !prev);
                    }}
                  >
                    <EllipsisVerticalIcon className="group-hover:w-6 group-hover:opacity-100 w-0 opacity-0 transition-all ease-in-out duration-100 text-zinc-300" />
                  </button>
                  {openOptions && (
                    <div
                      className="z-30 text-left absolute top-full mt-1 left-0 text-[10px] w-auto bg-dark rounded-2xl p-2 shadow-md border-[1px] border-secondary"
                    >
                      <p
                        onClick={(e) => {
                          e.stopPropagation();
                          const ok = confirm("Are you sure you want to delete this message?");
                          if (ok) deleteChatMessage(message);
                        }}
                        role="button"
                        className="border border-red-500 p-4 text-danger rounded-lg inline-flex items-center hover:bg-secondary"
                      >
                        <TrashIcon className="h-4 w-4 mr-2" />
                        Delete Message
                      </p>
                    </div>
                  )}
                </div>
              )}

              <div
                className={classNames(
                  "grid max-w-7xl gap-2",
                  message.attachments.length === 1 ? "grid-cols-1" : "",
                  message.attachments.length === 2 ? "grid-cols-2" : "",
                  message.attachments.length >= 3 ? "grid-cols-3" : "",
                  message.content ? "mb-6" : ""
                )}
              >
                {message.attachments.map((file) => (
                  <div
                    key={file._id}
                    className="group relative aspect-square rounded-xl overflow-hidden cursor-pointer"
                  >
                    <button
                      onClick={() => setResizedImage(file.url)}
                      className="absolute inset-0 z-20 flex justify-center items-center w-full gap-2 h-full bg-black/60 group-hover:opacity-100 opacity-0 transition-opacity ease-in-out duration-150"
                    >
                      <MagnifyingGlassPlusIcon className="h-6 w-6 text-white" />
                      <a
                        href={file.url}
                        download
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ArrowDownTrayIcon
                          title="download"
                          className="hover:text-zinc-400 h-6 w-6 text-white cursor-pointer"
                        />
                      </a>
                    </button>
                    <img
                      className="h-full w-full object-cover"
                      src={file.url}
                      alt="msg_img"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Text Content Section */}
          {message.content && (
            <div className="relative flex justify-between">
              {isOwnMessage && (
                <div className="relative inline-block" ref={optionsRef}>
                  <button
                    className="self-center options-button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenOptions((prev) => !prev);
                    }}
                  >
                    <EllipsisVerticalIcon className="group-hover:w-4 group-hover:opacity-100 w-0 opacity-0 transition-all ease-in-out duration-100 text-zinc-300" />
                  </button>
                  {openOptions && (
                    <div
                      className="delete-menu z-20 text-left -translate-x-24 -translate-y-4 absolute top-full mt-1 left-0 text-[10px] w-auto bg-dark rounded-2xl shadow-md border-[1px] border-secondary"
                    >
                      <p
                        onClick={(e) => {
                          e.stopPropagation();
                          const ok = confirm("Are you sure you want to delete this message?");
                          if (ok) deleteChatMessage(message);
                        }}
                        role="button"
                        className="p-2 text-danger rounded-lg inline-flex items-center hover:bg-secondary"
                      >
                        <TrashIcon className="h-4 w-4 mr-1" />
                        Delete Message
                      </p>
                    </div>
                  )}
                </div>
              )}
              <p className="text-sm">{message.content}</p>
            </div>
          )}

          {/* Timestamp / Attachments Icon */}
          <p
            className={classNames(
              "mt-1.5 self-end text-[10px] inline-flex items-center",
              isOwnMessage ? "text-zinc-50" : "text-zinc-400"
            )}
          >
            {message.attachments?.length > 0 && (
              <PaperClipIcon className="h-4 w-4 mr-2" />
            )}
            {moment(message.updatedAt).add("TIME_ZONE", "hours").fromNow(true)} ago
          </p>
        </div>
      </div>
    </>
  );
};

export default MessageItem;
