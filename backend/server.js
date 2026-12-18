
import express from "express" ;
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors" ;
//import { Content } from "openai/resources/skills/content.js";
import mongoose from "mongoose";
import chatRoutes from "./routes/chat.js";
import authRoutes from "./routes/auth.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config();
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json());
app.use(cors());

let lastDbError = null;
let dbConnectionPromise = null;

const getMongoUrl = () => {
  const raw =
    process.env.mongoDB_URL ||
    process.env.MONGODB_URL ||
    process.env.MONGODB_URI ||
    process.env.MONGO_URL ||
    "";
  return raw.trim().replace(/^["']|["']$/g, "");
};

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (dbConnectionPromise) {
    return dbConnectionPromise;
  }

  const mongoUrl = getMongoUrl();
  if (!mongoUrl) {
    lastDbError = "Missing mongoDB_URL environment variable";
    console.log("Failed to connect with Db!", lastDbError);
    throw new Error(lastDbError);
  }

  dbConnectionPromise = mongoose
    .connect(mongoUrl)
    .then((conn) => {
      lastDbError = null;
      console.log("Connected to Database!");
      return conn;
    })
    .catch((err) => {
      lastDbError = err?.message || String(err);
      dbConnectionPromise = null;
      console.log("Failed to connect with Db!", err);
      throw err;
    });

  return dbConnectionPromise;
};

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "SigmaGPT backend API is running" });
});

const healthHandler = async (req, res) => {
  if (mongoose.connection.readyState !== 1 && getMongoUrl()) {
    try {
      await connectDB();
    } catch {
      // lastDbError is recorded by connectDB
    }
  }
  res.json({
    status: "ok",
    dbConnected: mongoose.connection.readyState === 1,
    hasMongoUrl: Boolean(getMongoUrl()),
    dbError: lastDbError
  });
};

app.get("/health", healthHandler);
app.get("/api/health", healthHandler);

app.use("/api", async (req, res, next) => {
  if (req.path === "/health") {
    return next();
  }
  try {
    await connectDB();
    return next();
  } catch {
    return res.status(503).json({
      error: "Database connection unavailable. Please try again shortly."
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api", chatRoutes);

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`server running on ${PORT}`);
    connectDB().catch(() => {});
  });
}

export default app;


// app.post("/test" ,async(req,res) =>{
//     const options = {
//       method:"POST",
//       headers: {
//         "Content-Type": "application/json",
//         "Authorization": `Bearer ${process.env.NVIDIA_API_KEY}`
// },

//   body:JSON.stringify({
//      "model": "openai/gpt-oss-20b",
//      "messages": [{
//       role:"user",
//       content:req.body.message
//      }]
//   })
// };

//     try{
//      const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions" , options)
//       const data = await response.json();
//       //console.log(data.choices[0].message.content);
//       res.send(data.choices[0].message.content);
//     } catch(err){
//         console.log(err);
//     }
// });
