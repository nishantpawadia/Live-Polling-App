import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

console.log("index.js loaded");

const root = ReactDOM.createRoot(document.getElementById("root"));
console.log("root created", root);
root.render(<App />);