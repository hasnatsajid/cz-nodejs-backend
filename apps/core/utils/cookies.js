export const parseCookies = (cookieHeader) => {
  const cookies = {};
  cookieHeader &&
    cookieHeader.split(";").forEach((cookie) => {
      const parts = cookie.split("=");
      cookies[parts.shift().trim()] = decodeURI(parts.join("="));
    });
  return cookies;
};
