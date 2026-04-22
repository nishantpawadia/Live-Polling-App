const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
 });

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.send("Hello from Polling App Backend"));

mongoose.connect("mongodb://localhost:27017/pollDB")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

const pollSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  options: [
    {
      text: String,
      votes: {
        type: Number,
        default: 0
      }
    }
  ]
}, { timestamps: true });

const Poll = mongoose.model("Poll", pollSchema);
console.log("Poll model:", typeof Poll, Poll);

app.post("/create", async (req, res) => {
  try {
    const { question, options } = req.body;

    if (!question || !options.length) {
      return res.status(400).json({ error: "Invalid data" });
    }

    const poll = new Poll({
      question,
      options: options.map(opt => ({ text: opt }))
    });

    await poll.save();
    res.json(poll);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/polls", async (req, res) => {
  try {
    const polls = await Poll.find().sort({ createdAt: -1 });
    res.json(polls);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/vote/:id", async (req, res) => {
  try {
    const { optionIndex } = req.body;

    const poll = await Poll.findById(req.params.id);

    if (!poll) {
      return res.status(404).json({ error: "Poll not found" });
    }

    poll.options[optionIndex].votes += 1;

    await poll.save();

    io.emit("updatePoll", poll);

    res.json(poll);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

server.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});