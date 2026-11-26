// Frontend entry point. Providers wrap the app so every page can use
// routing (BrowserRouter), accessibility settings, login state, and the learning draft.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { A11yProvider } from "./context/A11yContext";
import { AuthProvider } from "./context/AuthContext";
import { LearningDraftProvider } from "./context/LearningDraftContext";
import { RewardProvider } from "./context/RewardContext";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <A11yProvider>
        <AuthProvider>
          <RewardProvider>
            <LearningDraftProvider>
              <App />
            </LearningDraftProvider>
          </RewardProvider>
        </AuthProvider>
      </A11yProvider>
    </BrowserRouter>
  </StrictMode>,
);
