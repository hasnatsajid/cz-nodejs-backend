import { getRequestData } from "../../../../utils/global.js";
import db from "../../database.js";

export const fetchProfile = async (req, res) => {
  const user = req.user;

  const result = await db.query(
    "SELECT full_name, email, username, phone, account_status, ip_address, last_login, is_2fa_enabled, is_email_verified, is_phone_verified FROM users WHERE email = $1",
    [user.email]
  );

  console.log("profile : ");

  if (result) {
    res.end(JSON.stringify(result.rows[0]));
  } else {
    res.setHeader(404);
    res.end(JSON.stringify({ error: "User not found" }));
  }
};

export const updateProfile = async (req, res) => {
  const user = req.user;
  const formData = await getRequestData(req);

  // console.log(formData);
  // return res.end();

  try {
    const result = await db.query(
      "UPDATE users SET full_name = COALESCE($1, full_name), username = COALESCE($2, username), phone = COALESCE($3, phone), updated_at = NOW() WHERE email = $4",
      [
        formData.full_name,
        formData.username ? formData.username : null,
        formData.phone,
        user.email,
      ]
    );

    if (result) {
      res.end(JSON.stringify({ message: "Profile updated successfully" }));
    } else {
      res.setHeader(404);
      res.end(JSON.stringify({ error: "User not found" }));
    }
  } catch (error) {
    console.error(error);
    res.statusCode = 500;
    res.end(JSON.stringify({ error: "Error updating profile" }));
  }
};
