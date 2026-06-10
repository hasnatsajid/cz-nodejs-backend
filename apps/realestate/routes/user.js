import { appRouter } from "../../router";
import config from "../config";

const apiRouter = appRouter({ localPrefix: "/" + config.app + "/users" });

// User Registration
apiRouter.get("/", (req, res) => {
  res.end("thanks");
});

// User Login
apiRouter.get("/", (req, res) => {
  res.end("thanks");
});

// User Logout
apiRouter.get("/", (req, res) => {
  res.end("thanks");
});

// Get User Profile
apiRouter.get("/", (req, res) => {
  res.end("thanks");
});

// Update User Profile
apiRouter.get("/", (req, res) => {
  res.end("thanks");
});

// Delete User Account
apiRouter.get("/", (req, res) => {
  res.end("thanks");
});

// Forgot Password
apiRouter.get("/", (req, res) => {
  res.end("thanks");
});

// Reset Password
apiRouter.get("/", (req, res) => {
  res.end("thanks");
});
