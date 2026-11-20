// src/ga4.js
import ReactGA from "react-ga4";

const MEASUREMENT_ID = "G-FQSMB8YV1D"; // Your real Measurement ID
ReactGA.initialize(MEASUREMENT_ID);

export const trackPageView = () => {
  ReactGA.send({ hitType: "pageview", page: window.location.pathname });
};
