import "./Chat.css";
import { useContext, useState, useEffect, useRef } from "react";
import Mycontext from "./Mycontext.jsx";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";

function Chat() {
  const { newChat, prevChats, reply } = useContext(Mycontext);
  const [typingState, setTypingState] = useState({ sourceReply: null, text: "" });
  const bottomRef = useRef(null);

  useEffect(() => {
    if (reply === null || !prevChats?.length) return;

    const words = reply.split(" ");
    let idx = 0;

    const interval = setInterval(() => {
      idx += 1;
      setTypingState({
        sourceReply: reply,
        text: words.slice(0, idx).join(" ")
      });
      if (idx >= words.length) {
        clearInterval(interval);
      }
    }, 30);

    return () => clearInterval(interval);
  }, [reply, prevChats]);

  const latestReply =
    reply !== null && typingState.sourceReply === reply ? typingState.text : "";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [prevChats, latestReply]);

  const isAnimatingLatest =
    reply !== null &&
    prevChats.length > 0 &&
    prevChats[prevChats.length - 1].role === "assistant";

  const staticChats = isAnimatingLatest ? prevChats.slice(0, -1) : prevChats;

  return (
    <div className="chats">
      {newChat && prevChats.length === 0 && (
        <div className="empty-chat">
          <h1>Start a New Chat !</h1>
          <p>Ask anything, write code, or pick an assistant mode from the top menu.</p>
        </div>
      )}

      {staticChats.map((chat, idx) => (
        <div className={chat.role === "user" ? "userDiv" : "gptDiv"} key={idx}>
          {chat.role === "user" ? (
            <p className="userMessage">{chat.content}</p>
          ) : (
            <div className="gptMessage markdown-body">
              <ReactMarkdown rehypePlugins={[rehypeHighlight]}>
                {chat.content}
              </ReactMarkdown>
            </div>
          )}
        </div>
      ))}

      {isAnimatingLatest && (
        <div className="gptDiv" key="typing-reply">
          <div className="gptMessage markdown-body">
            <ReactMarkdown rehypePlugins={[rehypeHighlight]}>
              {latestReply}
            </ReactMarkdown>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}

export default Chat;
