import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Campaign } from "./Campaign";
import "../styles.css";
import "./campaign.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Campaign />
  </StrictMode>,
);
