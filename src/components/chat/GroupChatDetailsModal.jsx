import { Dialog, Transition } from "@headlessui/react";
import {
  PencilIcon,
  TrashIcon,
  UserGroupIcon,
  UserPlusIcon,
  XMarkIcon,
} from "@heroicons/react/20/solid";
import React, { Fragment, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { 
  addGroupParticipant, 
  deleteGroupChat, 
  fetchAvailableUsers, 
  fetchGroupInfo, 
  removeGroupParticipant, 
  updateGroupChatName 
} from "../../store/Slices/chatSlice";
import Button from "../Button";
import Input from "../Input";
import Select from "../Select";

const GroupChatDetailsModal = ({ open, onClose, chatId }) => {
  const dispatch = useDispatch();
  const { userData:user } = useSelector(state => state.auth);
  const { 
    groupDetails, 
    availableUsers, 
    loadingGroup: loading 
  } = useSelector(state => state.chat);
  
  const [addingParticipant, setAddingParticipant] = useState(false);
  const [renamingGroup, setRenamingGroup] = useState(false);
  const [participantToBeAdded, setParticipantToBeAdded] = useState("");
  const [newGroupName, setNewGroupName] = useState("");

  useEffect(() => {
    if (open) {
      dispatch(fetchGroupInfo(chatId));
      dispatch(fetchAvailableUsers());
    }
  }, [open, chatId, dispatch]);

  const handleGroupNameUpdate = async () => {
    if (!newGroupName) return alert("Group name is required");
    await dispatch(updateGroupChatName({ chatId, name: newGroupName }));
    setRenamingGroup(false);
  };

  const handleDeleteGroup = async () => {
    if (groupDetails?.admin !== user?._id) {
      return alert("You are not the admin of the group");
    }
    
    const ok = confirm("Are you sure you want to delete this group?");
    if (ok) {
      await dispatch(deleteGroupChat(chatId));
      onClose();
    }
  };

  const handleRemoveParticipant = async (participantId) => {
    const ok = confirm("Are you sure you want to remove this participant?");
    if (ok) {
      await dispatch(removeGroupParticipant({ chatId, participantId }));
    }
  };

  const handleAddParticipant = async () => {
    if (!participantToBeAdded) return alert("Please select a participant to add.");
    await dispatch(addGroupParticipant({ chatId, participantId: participantToBeAdded }));
    setParticipantToBeAdded("");
    setAddingParticipant(false);
  };

  const handleClose = () => {
    setNewGroupName("");
    setParticipantToBeAdded("");
    setAddingParticipant(false);
    setRenamingGroup(false);
    onClose();
  };

  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="relative z-40" onClose={handleClose}>
        <Transition.Child
          as={Fragment}
          enter="transform transition ease-in-out duration-500 sm:duration-700"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="transform transition ease-in-out duration-500 sm:duration-700"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/50" />
        </Transition.Child>
        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10 sm:pl-16">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-500 sm:duration-700"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-500 sm:duration-700"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel className="pointer-events-auto w-screen max-w-2xl">
                  <div className="flex h-full flex-col overflow-y-scroll bg-secondary py-6 shadow-xl">
                    <div className="px-4 sm:px-6">
                      <div className="flex items-start justify-between">
                        <div className="ml-3 flex h-7 items-center">
                          <button
                            type="button"
                            className="relative rounded-md bg-secondary text-zinc-400 hover:text-zinc-500 focus:outline-none"
                            onClick={handleClose}
                          >
                            <span className="absolute -inset-2.5" />
                            <span className="sr-only">Close panel</span>
                            <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="relative mt-6 flex-1 px-4 sm:px-6">
                      <div className="flex flex-col justify-center items-start">
                        <div className="flex pl-16 justify-center items-center relative w-full h-max gap-3">
                          {groupDetails?.participants?.slice(0, 3).map((p) => (
                            <img
                              className="w-24 h-24 -ml-16 rounded-full outline outline-4 outline-secondary"
                              key={p._id}
                              src={p.avatar.url}
                              alt="avatar"
                            />
                          ))}
                          {groupDetails?.participants && groupDetails.participants.length > 3 && (
                            <p>+{groupDetails.participants.length - 3}</p>
                          )}
                        </div>
                        <div className="w-full flex flex-col justify-center items-center text-center">
                          {renamingGroup ? (
                            <div className="w-full flex justify-center items-center mt-5 gap-2">
                              <Input
                                placeholder="Enter new group name..."
                                value={newGroupName}
                                onChange={(e) => setNewGroupName(e.target.value)}
                              />
                              <Button 
                                severity="primary" 
                                onClick={handleGroupNameUpdate}
                                disabled={loading}
                              >
                                Save
                              </Button>
                              <Button 
                                severity="secondary" 
                                onClick={() => setRenamingGroup(false)}
                                disabled={loading}
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <div className="w-full inline-flex justify-center items-center text-center mt-5">
                              <h1 className="text-2xl font-semibold truncate-1">
                                {groupDetails?.name}
                              </h1>
                              {groupDetails?.admin === user?._id && (
                                <button onClick={() => setRenamingGroup(true)}>
                                  <PencilIcon className="w-5 h-5 ml-4" />
                                </button>
                              )}
                            </div>
                          )}
                          <p className="mt-2 text-zinc-400 text-sm">
                            Group · {groupDetails?.participants?.length || 0} participants
                          </p>
                        </div>
                        <hr className="border-[0.1px] border-zinc-600 my-5 w-full" />
                        <div className="w-full">
                          <p className="inline-flex items-center">
                            <UserGroupIcon className="h-6 w-6 mr-2" /> {groupDetails?.participants?.length || 0} Participants
                          </p>
                          <div className="w-full">
                            {groupDetails?.participants?.map((part) => (
                              <React.Fragment key={part._id}>
                                <div className="flex justify-between items-center w-full py-4">
                                  <div className="flex justify-start items-start gap-3 w-full">
                                    <img className="h-12 w-12 rounded-full" src={part.avatar.url} />
                                    <div>
                                      <p className="text-white font-semibold text-sm inline-flex items-center w-full">
                                        {part.username}
                                        {part._id === groupDetails.admin && (
                                          <span className="ml-2 text-[10px] px-4 bg-success/10 border-[0.1px] border-success rounded-full text-success">
                                            admin
                                          </span>
                                        )}
                                      </p>
                                      <small className="text-zinc-400">{part.email}</small>
                                    </div>
                                  </div>
                                  {groupDetails.admin === user?._id && (
                                    <div>
                                      <Button
                                        onClick={() => handleRemoveParticipant(part._id)}
                                        size="small"
                                        severity="danger"
                                        disabled={loading}
                                      >
                                        Remove
                                      </Button>
                                    </div>
                                  )}
                                </div>
                                <hr className="border-[0.1px] border-zinc-600 my-1 w-full" />
                              </React.Fragment>
                            ))}
                            {groupDetails?.admin === user?._id && (
                              <div className="w-full my-5 flex flex-col justify-center items-center gap-4">
                                {!addingParticipant ? (
                                  <Button 
                                    onClick={() => setAddingParticipant(true)} 
                                    fullWidth 
                                    severity="primary"
                                    disabled={loading}
                                  >
                                    <UserPlusIcon className="w-5 h-5 mr-1" /> Add participant
                                  </Button>
                                ) : (
                                  <div className="w-full flex justify-start items-center gap-2">
                                    <Select
                                      placeholder="Select a user to add..."
                                      value={participantToBeAdded}
                                      options={availableUsers.map((user) => ({ label: user.username, value: user._id }))}
                                      onChange={({ value }) => setParticipantToBeAdded(value)}
                                    />
                                    <Button 
                                      onClick={handleAddParticipant}
                                      disabled={loading}
                                    >
                                      + Add
                                    </Button>
                                    <Button 
                                      severity="secondary" 
                                      onClick={() => { 
                                        setAddingParticipant(false); 
                                        setParticipantToBeAdded(""); 
                                      }}
                                      disabled={loading}
                                    >
                                      Cancel
                                    </Button>
                                  </div>
                                )}
                                <Button 
                                  fullWidth 
                                  severity="danger" 
                                  onClick={handleDeleteGroup}
                                  disabled={loading}
                                >
                                  <TrashIcon className="w-5 h-5 mr-1" /> Delete group
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

export default GroupChatDetailsModal;