const configuredApiUrl = process.env.REACT_APP_API_URL || "http://localhost:8081";
export const API_BASE_URL = configuredApiUrl.replace(/\/+$/, "");

export function getImageUrl(fileName) {
  return `${API_BASE_URL}/images/${encodeURIComponent(fileName)}`;
}

/** Fetch JSON from the Express API while always sending the session cookie. */
async function fetchModel(url, options = {}) {
  const requestUrl = /^https?:\/\//i.test(url)
    ? url
    : `${API_BASE_URL}${url.startsWith("/") ? url : `/${url}`}`;

  const headers = {
    Accept: "application/json",
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(requestUrl, {
      credentials: "include",
      ...options,
      headers,
    });
  } catch (error) {
    const networkError = new Error(
      `Không thể kết nối tới máy chủ. Hãy kiểm tra backend và REACT_APP_API_URL (${API_BASE_URL}).`
    );
    networkError.cause = error;
    throw networkError;
  }

  const responseText = await response.text();
  let data = null;
  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch (error) {
      data = responseText;
    }
  }

  if (!response.ok) {
    const message = data && typeof data === "object" && data.message
      ? data.message
      : `Yêu cầu thất bại (HTTP ${response.status}).`;
    const requestError = new Error(message);
    requestError.status = response.status;
    throw requestError;
  }

  return data;
}

export default fetchModel;
