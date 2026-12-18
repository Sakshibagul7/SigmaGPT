import "./Chatwindow.css";
import Chat from "./Chat.jsx";
import Mycontext from "./Mycontext.jsx";
import { ASSISTANT_MODES } from "./constants.js";
import { useContext, useState, useEffect, useRef } from "react";
import { ScaleLoader } from "react-spinners";

function Chatwindow() {
  const {
    prompt,
    setPrompt,
    setReply,
    currThreadId,
    setPrevChats,
    setNewChat,
    theme,
    toggleTheme,
    selectedMode,
    setSelectedMode,
    user,
    logout,
    authFetch,
    createNewChat
  } = useContext(Mycontext);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isModelMenuOpen, setIsModelMenuOpen] = useState(false);

  const userMenuRef = useRef(null);
  const modelMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setIsUserMenuOpen(false);
      }
      if (modelMenuRef.current && !modelMenuRef.current.contains(e.target)) {
        setIsModelMenuOpen(false);
      }
    };

    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setIsUserMenuOpen(false);
        setIsModelMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const currentModeObj =
    ASSISTANT_MODES.find((m) => m.id === selectedMode) || ASSISTANT_MODES[0];

  const getReply = async (e) => {
    if (e) e.preventDefault();
    const userPrompt = prompt.trim();
    if (!userPrompt || loading) return;

    setErrorMsg("");
    setLoading(true);
    setNewChat(false);
    setPrompt("");
    setReply(null);
    setPrevChats((prev) => [...prev, { role: "user", content: userPrompt }]);

    try {
      const response = await authFetch("/chat", {
        method: "POST",
        body: JSON.stringify({
          message: userPrompt,
          threadId: currThreadId,
          mode: selectedMode
        })
      });
      const res = await response.json();

      if (response.ok && res.reply !== undefined) {
        setPrevChats((prev) => [...prev, { role: "assistant", content: res.reply }]);
        setReply(res.reply);
      } else {
        setErrorMsg(res.error || "Failed to get a response.");
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Network error while reaching SigmaGPT server.");
    } finally {
      setLoading(false);
    }
  };

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <div className="chatWindow">
      <div className="navbar">
        <div className="modelDropdownWrapper" ref={modelMenuRef}>
          <button
            type="button"
            className="modelTrigger"
            onClick={() => {
              setIsModelMenuOpen((prev) => !prev);
              setIsUserMenuOpen(false);
            }}
            aria-expanded={isModelMenuOpen}
          >
            <span>{currentModeObj.label}</span>
            <i className={`fa-solid fa-chevron-down ${isModelMenuOpen ? "rotated" : ""}`}></i>
          </button>

          {isModelMenuOpen && (
            <div className="dropDown modelDropDown">
              <div className="dropDownHeader">Assistant Mode</div>
              {ASSISTANT_MODES.map((mode) => (
                <button
                  type="button"
                  key={mode.id}
                  className={`dropDownItem modelItem ${selectedMode === mode.id ? "active" : ""}`}
                  onClick={() => {
                    setSelectedMode(mode.id);
                    setIsModelMenuOpen(false);
                  }}
                >
                  <div className="modelItemText">
                    <span className="modelItemTitle">{mode.label}</span>
                    <span className="modelItemDesc">{mode.description}</span>
                  </div>
                  {selectedMode === mode.id && <i className="fa-solid fa-check"></i>}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="navbarActions">
          <button
            type="button"
            className="themeToggleBtn"
            onClick={toggleTheme}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            aria-label="Toggle color theme"
          >
            <i className={theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon"}></i>
          </button>

          <div className="userIconDiv" ref={userMenuRef}>
            <button
              type="button"
              className="userIcon"
              onClick={() => {
                setIsUserMenuOpen((prev) => !prev);
                setIsModelMenuOpen(false);
              }}
              aria-label="Open account menu"
              aria-expanded={isUserMenuOpen}
              title={user?.name || "Account"}
            >
              <span>{userInitial}</span>
            </button>

            {isUserMenuOpen && (
              <div className="dropDown userDropDown">
                <div className="userProfileInfo">
                  <div className="userProfileAvatar">{userInitial}</div>
                  <div className="userProfileMeta">
                    <span className="userProfileName">{user?.name}</span>
                    <span className="userProfileEmail">{user?.email}</span>
                  </div>
                  <span className="userRoleBadge">{user?.role || "user"}</span>
                </div>

                <div className="dropDownDivider"></div>

                <button
                  type="button"
                  className="dropDownItem"
                  onClick={() => {
                    toggleTheme();
                    setIsUserMenuOpen(false);
                  }}
                >
                  <i className={theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon"}></i>
                  <span>{theme === "dark" ? "Light Theme" : "Dark Theme"}</span>
                </button>

                <button
                  type="button"
                  className="dropDownItem"
                  onClick={() => {
                    createNewChat();
                    setIsUserMenuOpen(false);
                  }}
                >
                  <i className="fa-solid fa-plus"></i>
                  <span>New Chat</span>
                </button>

                <div className="dropDownDivider"></div>

                <button
                  type="button"
                  className="dropDownItem danger"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    logout();
                  }}
                >
                  <i className="fa-solid fa-arrow-right-from-bracket"></i>
                  <span>Log out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <Chat />

      {loading && (
        <div className="loaderWrap">
          <ScaleLoader color={theme === "dark" ? "#ececec" : "#171717"} loading={loading} height={24} />
        </div>
      )}

      {errorMsg && <div className="chatErrorBanner">{errorMsg}</div>}

      <div className="chatInput">
        <form className="inputBox" onSubmit={getReply}>
          <input
            type="text"
            placeholder="Ask Anything"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            disabled={loading}
          />
          <button type="submit" className="submit" disabled={loading || !prompt.trim()} aria-label="Send message">
            <i className="fa-solid fa-paper-plane"></i>
          </button>
        </form>
        <p className="info">
          SigmaGPT can make mistakes. Check important info. See Cookie Preferences.
        </p>
      </div>
    </div>
  );
}

export default Chatwindow;
