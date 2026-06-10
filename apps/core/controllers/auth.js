// login.js
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../database.js";
import config from "../config.js";
import { getRequestData } from "../../../utils/global.js";
import {
  authTokenRenewer,
  generateOtpAuthUrl,
  generateQrCodeUrl,
  generateSecretKey,
} from "../utils/auth.js";
import {
  validateEmail,
  validatePassword,
  validateString,
} from "../utils/input.js";
import { isDevelopment } from "../utils/helpers.js";

const fetchUser = async (email, password) => {
  const result = await db.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  const user = result.rows[0];

  if (!user) {
    throw new Error("User not found");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new Error("Invalid password");
  }

  if (!validateEmail(email)) {
    throw new Error("Invalid Email.");
  }

  if (!validatePassword(password)) {
    throw new Error(
      "Password must be at least 8 characters long and include at least one letter and one number."
    );
  }

  const accessToken = jwt.sign(
    { email: user.email },
    config.accessTokenSecret,
    { expiresIn: "15m" }
  );
  const refreshToken = jwt.sign(
    { email: user.email },
    config.refreshTokenSecret,
    { expiresIn: "30d" }
  );

  await db.query("UPDATE users SET refresh_token = $1 WHERE email = $2", [
    refreshToken,
    user.email,
  ]);

  return { accessToken, refreshToken };
};

export const loginUser = async (req, res) => {
  const requestData = await getRequestData(req);
  const { email, password } = requestData;

  try {
    const { accessToken, refreshToken } = await fetchUser(email, password);
    res.writeHead(200, {
      "Content-Type": "application/json",
      "Set-Cookie": `accessToken=${accessToken}; HttpOnly; ${
        isDevelopment ? "" : "Secure; "
      }SameSite=Lax; path=/; Max-Age=900; ${
        isDevelopment ? "" : "Domain=circumz.com"
      }`,
    });
    res.end(JSON.stringify({ refreshToken }));
  } catch (error) {
    res.writeHead(400, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: error.message }));
  }
};

const createUser = async (full_name, email, password) => {
  const hashedPassword = await bcrypt.hash(password, 10);

  const accessToken = jwt.sign({ email }, config.accessTokenSecret, {
    expiresIn: "15m",
  });
  const refreshToken = jwt.sign({ email }, config.refreshTokenSecret, {
    expiresIn: "30d",
  });

  await db.query(
    "INSERT INTO users (full_name, email, password, refresh_token) VALUES ($1, $2, $3, $4)",
    [full_name, email, hashedPassword, refreshToken]
  );

  return { accessToken, refreshToken };
};

export const registerUser = async (req, res) => {
  const requestData = await getRequestData(req);
  const { full_name, email, password } = requestData;

  if (
    !validateString(full_name, {
      minLength: 1,
      maxLength: 255,
      regex: /^[a-zA-Z\s]{1,255}$/,
    })
  ) {
    res.writeHead(400, { "Content-Type": "application/json" });
    return res.end(
      JSON.stringify({
        error:
          "Name should only contain letters and spaces with length between 1-255",
      })
    );
  }

  if (!validateEmail(email)) {
    res.writeHead(400, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ error: "Invalid email format" }));
  }

  if (!validatePassword(password)) {
    res.writeHead(400, { "Content-Type": "application/json" });
    return res.end(
      JSON.stringify({
        error:
          "Password must be at least 8 characters long and include at least one letter and one number.",
      })
    );
  }

  try {
    const tokens = await createUser(full_name, email, password);
    res.writeHead(201, {
      "Content-Type": "application/json",
      "Set-Cookie": `accessToken=${tokens.accessToken}; HttpOnly; ${
        isDevelopment ? "" : "Secure; "
      }SameSite=Lax; path=/; Max-Age=900; ${
        isDevelopment ? "" : "Domain=circumz.com"
      }`,
    });
    return res.end(
      JSON.stringify({
        refreshToken: tokens.refreshToken,
        message: "User registered successfully.",
      })
    );
  } catch (error) {
    res.writeHead(400, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: error.message }));
  }
};

export const protectedUser = async (req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(
    JSON.stringify({ message: "This is protected data", user: req.user })
  );
  // authenticateToken(req, res, () => {
  //   res.writeHead(200, { "Content-Type": "application/json" });
  //   res.end(
  //     JSON.stringify({ message: "This is protected data", user: req.user })
  //   );
  // });
};

export const logout = async (refreshToken) => {
  const res = await client.query(
    "SELECT * FROM users WHERE refresh_token = $1",
    [refreshToken]
  );
  const user = res.rows[0];

  if (user) {
    await client.query(
      "UPDATE users SET refresh_token = NULL WHERE email = $1",
      [user.email]
    );
  }

  return { message: "Logged out successfully" };
};

export const renewAuthTokens = async (req, res) => {
  const requestData = await getRequestData(req);
  const { refreshToken } = requestData;

  try {
    const newTokens = await authTokenRenewer({
      oldRefreshToken: refreshToken,
    });

    res.writeHead(200, {
      "Content-Type": "application/json",
      "Set-Cookie": `accessToken=${newTokens.accessToken}; HttpOnly; ${
        isDevelopment ? "" : "Secure; "
      }SameSite=Lax; path=/; Max-Age=900; ${
        isDevelopment ? "" : "Domain=circumz.com"
      }`,
    });

    res.end(JSON.stringify({ refreshToken: newTokens.refreshToken }));
  } catch (error) {
    res.writeHead(409, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: error.message }));
  }
};

export const enable2fa = async (req, res) => {
  const { email } = await getRequestData(req);
  const secret = generateSecretKey();

  // Store the secret in your database
  // e.g., user.twoFactorSecret = secret;

  const otpAuthUrl = generateOtpAuthUrl(secret, email);
  const qrCodeUrl = generateQrCodeUrl(otpAuthUrl);

  // console.log(qrCodeUrl);

  res.end(`<img src="${qrCodeUrl}">`);
};

export const verify2fa = (req, res) => {
  const userToken = req.body.token;
  const userSecret = req.body.secret; // Retrieved from the database

  if (verifyTOTP(userToken, userSecret)) {
    res.send("2FA enabled and verified successfully!");
  } else {
    res.status(400).send("Invalid OTP. Please try again.");
  }
};
