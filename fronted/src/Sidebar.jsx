import "./Sidebar.css";
import { useContext, useEffect, useCallback } from "react";
import Mycontext from "./Mycontext.jsx";

function Sidebar() {
  const {
    allThreads,
    setAllThreads,
    currThreadId,
    setCurrThreadId,
    setNewChat,
    setPrevChats,
    setReply,
    reply,
    user,
    authFetch,
    createNewChat
  } = useContext(Mycontext);

  const getAllThreads = useCallback(async () => {
    if (!user) return;
    try {
      const response = await authFetch("/thread");
      if (!response.ok) return;
      const res = await response.json();
      const filteredData = res.map((thread) => ({
        threadId: thread.ThreadID,
        title: thread.title || "New Chat"
      }));
      setAllThreads(filteredData);
    } catch (err) {
      console.error("Failed to fetch threads:", err);
    }
  }, [authFetch, setAllThreads, user]);

  useEffect(() => {
    getAllThreads();
  }, [getAllThreads, currThreadId, reply]);

  const changeThread = async (newThreadId) => {
    setCurrThreadId(newThreadId);
    try {
      const response = await authFetch(`/thread/${newThreadId}`);
      if (!response.ok) return;
      const res = await response.json();
      setPrevChats(res);
      setNewChat(false);
      setReply(null);
    } catch (err) {
      console.error("Failed to load thread:", err);
    }
  };

  const deleteThread = async (threadId) => {
    try {
      const response = await authFetch(`/thread/${threadId}`, {
        method: "DELETE"
      });
      if (!response.ok) return;

      setAllThreads((prev) => prev.filter((thread) => thread.threadId !== threadId));

      if (threadId === currThreadId) {
        createNewChat();
      }
    } catch (err) {
      console.error("Failed to delete thread:", err);
    }
  };

  return (
    <section className="sidebar">
      <button
        className="new-chat-button"
        type="button"
        aria-label="New chat"
        onClick={createNewChat}
      >
        <div className="new-chat-brand">
          <img className="sidebar-logo" src="/chatgpt.svg" alt="ChatGPT logo" />
          <span>New Chat</span>
        </div>
        <i className="fa-solid fa-pen-to-square"></i>
      </button>

      <ul className="history">
        {allThreads?.length === 0 ? (
          <li className="history-empty">No chat history yet</li>
        ) : (
          allThreads.map((thread) => (
            <li
              key={thread.threadId}
              onClick={() => changeThread(thread.threadId)}
              className={thread.threadId === currThreadId ? "highlighted" : ""}
              title={thread.title}
            >
              <span className="thread-title">{thread.title}</span>
              <i
                className="fa-solid fa-trash delete-thread-icon"
                role="button"
                tabIndex={0}
                aria-label={`Delete ${thread.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  deleteThread(thread.threadId);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.stopPropagation();
                    deleteThread(thread.threadId);
                  }
                }}
              ></i>
            </li>
          ))
        )}
      </ul>

      <div className="sign">
        <p>BY Sakshi Bagul &hearts;</p>
      </div>
    </section>
  );
}

export default Sidebar;
