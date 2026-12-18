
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

const getMongoUrl = () => {
  const raw =
    process.env.mongoDB_URL ||
    process.env.MONGODB_URL ||
    process.env.MONGODB_URI ||
    process.env.MONGO_URL ||
    "";
  return raw.trim().replace(/^["']|["']$/g, "");
};

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "SigmaGPT backend API is running" });
});

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    dbConnected: mongoose.connection.readyState === 1,
    hasMongoUrl: Boolean(getMongoUrl()),
    dbError: lastDbError
  });
});

app.use("/api/auth", authRoutes);
app.use("/api", chatRoutes);

app.listen(PORT ,() => {
  console.log(`server running on ${PORT}`);
  connectDB();
});

const connectDB = async() => {
 try {
   const mongoUrl = getMongoUrl();
   if (!mongoUrl) {
     lastDbError = "Missing mongoDB_URL environment variable";
     console.log("Failed to connect with Db!", lastDbError);
     return;
   }
   await mongoose.connect(mongoUrl);
   lastDbError = null;
   console.log("Connected to Database!");
} catch(err){
  lastDbError = err?.message || String(err);
  console.log("Failed to connect with Db!" , err);
}
}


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
