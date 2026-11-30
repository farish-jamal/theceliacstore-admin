import axios from "axios";
import { getItem, removeItem } from "@/utils/local_storage";
import { BACKEND_URL } from "@/utils/url";

export const apiService = async ({
  endpoint,
  method = "GET",
  data,
  params,
  token: _token,
  headers = {},
  customUrl,
  removeToken = false,
  signal
}) => {
  try {
    const token = getItem("token");

    const requestHeaders = {
      "ngrok-skip-browser-warning": "true",
      ...headers,
    };

    if (!removeToken && (token || _token)) {
      requestHeaders.Authorization = `Bearer ${_token || token}`;
    }

    const requestObj = {
      url: `${customUrl ? customUrl : BACKEND_URL}/${endpoint}`,
      params,
      method,
      data,
      signal,
      headers: requestHeaders,
    };

    const { data: res } = await axios(requestObj);
    return { response: res };
  } catch (error) {
    console.error(error, "backend endpoint error");
    if (!removeToken) signOutIfLoginRejected(error);
    return { success: false, error: true, ...(error || {}) };
  }
};

// Staff logins expire after 7 days, and all logins are cut when the signing key changes.
// The backend then answers 403 "Invalid or expired token"; clear the saved login and go to sign-in
// instead of leaving staff on pages whose data silently fails to load.
let signingOut = false;
function signOutIfLoginRejected(error) {
  const res = error?.response;
  if (signingOut || res?.status !== 403 || res?.data?.message !== "Invalid or expired token") return;
  signingOut = true;
  removeItem("token");
  if (window.location.pathname !== "/login") window.location.assign("/login");
}
