import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { SoldierProvider } from "./context/SoldierContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <SoldierProvider>
          <App />
          <Toaster position="top-right" />
        </SoldierProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);