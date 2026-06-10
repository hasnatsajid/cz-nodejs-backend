import config from "../config.js";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import db from "../database.js";

export const authTokenRenewer = async ({ oldRefreshToken }) => {
  if (!oldRefreshToken) {
    throw new Error("Refresh token is required");
  }

  let decoded;
  try {
    decoded = jwt.verify(oldRefreshToken, config.refreshTokenSecret);
  } catch (err) {
    console.log(err);
    throw new Error("Invalid refresh token");
  }

  const res = await db.query(
    "SELECT full_name, email, username, refresh_token FROM users WHERE email = $1",
    [decoded.email]
  );
  const user = res.rows[0];

  if (!user || user.refresh_token !== oldRefreshToken) {
    throw new Error("Invalid refresh token");
  }

  const newAccessToken = jwt.sign(
    { email: user.email },
    config.accessTokenSecret,
    { expiresIn: "15m" }
  );
  const newRefreshToken = jwt.sign(
    { email: user.email },
    config.refreshTokenSecret,
    { expiresIn: "30d" }
  );

  await db.query("UPDATE users SET refresh_token = $1 WHERE email = $2", [
    newRefreshToken,
    user.email,
  ]);

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

export const generateSecretKey = (length = 32) => {
  const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"; // Base32 charset
  let secret = "";
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * charset.length);
    secret += charset[randomIndex];
  }
  return secret;
};

export const generateOtpAuthUrl = (secret, userEmail, appName = "Circumz") => {
  return `otpauth://totp/${encodeURIComponent(appName)}:${encodeURIComponent(
    userEmail
  )}?secret=${secret}&issuer=${encodeURIComponent(appName)}`;
};

export const generateQrCodeUrl = (otpAuthUrl) => {
  return `https://chart.googleapis.com/chart?chs=200x200&chld=M|0&cht=qr&chl=${encodeURIComponent(
    otpAuthUrl
  )}`;
};

export const getTOTP = (secret, timeStep = 30) => {
  const epoch = Math.floor(Date.now() / 1000);
  const counter = Math.floor(epoch / timeStep);
  const key = Buffer.from(secret, "base32"); // You need to implement Base32 decoding

  const counterBuffer = Buffer.alloc(8);
  for (let i = 7; i >= 0; i--) {
    counterBuffer[i] = counter & 0xff;
    counter = counter >> 8;
  }

  const hmac = crypto.createHmac("sha1", key).update(counterBuffer).digest();
  const offset = hmac[hmac.length - 1] & 0xf;
  const code = (hmac.readUInt32BE(offset) & 0x7fffffff) % 1000000;

  return code.toString().padStart(6, "0");
};

export const verifyTOTP = (userToken, secret) => {
  const generatedToken = getTOTP(secret);
  return userToken === generatedToken;
};
