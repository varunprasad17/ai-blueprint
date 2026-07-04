import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";
import "./App.css";

// This is the entry point of the React app — it mounts <App /> into the
// <div id="root"> element defined in index.html.
ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
