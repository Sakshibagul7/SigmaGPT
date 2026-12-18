import "./App.css";
import Sidebar from "./Sidebar.jsx";
import Chatwindow from "./Chatwindow.jsx";
import Auth from "./Auth.jsx";
import { useState, useEffect, useCallback } from "react";
import Mycontext from "./Mycontext.jsx";
import { v1 as uuid } from "uuid";

const API_BASE =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "/api" : "http://localhost:8080/api");

function App() {
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState(null);
  const [currThreadId, setCurrThreadId] = useState(uuid());
  const [prevChats, setPrevChats] = useState([]);
  const [newChat, setNewChat] = useState(true);
  const [allThreads, setAllThreads] = useState([]);
  const [selectedMode, setSelectedMode] = useState("standard");

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("sigmagpt_theme") || "dark";
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("sigmagpt_token") || null;
  });
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(localStorage.getItem("sigmagpt_token")));

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("sigmagpt_theme", theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const createNewChat = useCallback(() => {
    setNewChat(true);
    setPrompt("");
    setReply(null);
    setCurrThreadId(uuid());
    setPrevChats([]);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("sigmagpt_token");
    setToken(null);
    setUser(null);
    setAllThreads([]);
    createNewChat();
  }, [createNewChat]);

  const authFetch = useCallback(async (endpoint, options = {}) => {
    const activeToken = localStorage.getItem("sigmagpt_token");
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {}),
      ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {})
    };

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
    });

    if (response.status === 401) {
      logout();
    }

    return response;
  }, [logout]);

  useEffect(() => {
    const verifySession = async () => {
      if (!token) {
        setAuthLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok && data.user) {
          setUser(data.user);
        } else {
          logout();
        }
      } catch (err) {
        console.error("Failed to verify session:", err);
      } finally {
        setAuthLoading(false);
      }
    };

    verifySession();
  }, [token, logout]);

  const login = async (email, password) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Login failed");
    }
    localStorage.setItem("sigmagpt_token", data.token);
    setToken(data.token);
    setUser(data.user);
    createNewChat();
  };

  const register = async (name, email, password) => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Registration failed");
    }
    localStorage.setItem("sigmagpt_token", data.token);
    setToken(data.token);
    setUser(data.user);
    createNewChat();
  };

  const providerValues = {
    prompt, setPrompt,
    reply, setReply,
    currThreadId, setCurrThreadId,
    newChat, setNewChat,
    prevChats, setPrevChats,
    allThreads, setAllThreads,
    theme, setTheme, toggleTheme,
    selectedMode, setSelectedMode,
    user, token, authLoading,
    login, register, logout,
    authFetch,
    createNewChat
  };

  if (authLoading) {
    return (
      <div className="app-loading">
        <span>Loading SigmaGPT...</span>
      </div>
    );
  }

  return (
    <Mycontext.Provider value={providerValues}>
      {!user ? (
        <Auth />
      ) : (
        <div className="app">
          <Sidebar />
          <Chatwindow />
        </div>
      )}
    </Mycontext.Provider>
  );
}

export default App;
