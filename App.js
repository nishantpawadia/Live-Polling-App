import React, { useEffect, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import "./App.css";

const socket = io("http://localhost:5000");

function App() {
  console.log("App component rendered");
  const [polls, setPolls] = useState([]);
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);

  const fetchPolls = async () => {
    try {
      const res = await axios.get("http://localhost:5000/polls");
      setPolls(res.data);
    } catch (error) {
      console.error("Error fetching polls:", error);
    }
  };

  useEffect(() => {
    fetchPolls();
  }, []);

  // Real-time updates
  useEffect(() => {
    socket.on("updatePoll", updatedPoll => {
      setPolls(prev =>
        prev.map(p => p._id === updatedPoll._id ? updatedPoll : p)
      );
    });
  }, []);

  // Create Poll
  const createPoll = async () => {
    try {
      await axios.post("http://localhost:5000/create", {
        question,
        options
      });

      setQuestion("");
      setOptions(["", ""]);
      fetchPolls();
    } catch (error) {
      console.error("Error creating poll:", error);
    }
  };

  // Vote
  const vote = async (id, index) => {
    try {
      await axios.post(`http://localhost:5000/vote/${id}`, {
        optionIndex: index
      });
    } catch (error) {
      console.error("Error voting:", error);
    }
  };

  // Add option field
  const addOption = () => {
    setOptions([...options, ""]);
  };

  return (
    <div className="container">
      <h1>Polling App (Live Voting)</h1>

      <div className="create">
        <input
          placeholder="Enter question"
          value={question}
          onChange={e => setQuestion(e.target.value)}
        />

        {options.map((opt, i) => (
          <input
            key={i}
            placeholder={`Option ${i + 1}`}
            value={opt}
            onChange={e => {
              const newOpts = [...options];
              newOpts[i] = e.target.value;
              setOptions(newOpts);
            }}
          />
        ))}

        <button onClick={addOption}>+ Add Option</button>
        <button onClick={createPoll}>Create Poll</button>
      </div>

      <hr />

      {polls.map(poll => (
        <div key={poll._id} className="poll">
          <h3>{poll.question}</h3>

          {poll.options.map((opt, i) => {
            const total = poll.options.reduce((sum, o) => sum + o.votes, 0);
            const percent = total ? ((opt.votes / total) * 100).toFixed(1) : 0;

            return (
              <button onClick={() => vote(poll._id, i)}>
                {opt.text} — {opt.votes} votes ({percent}%)
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default App;