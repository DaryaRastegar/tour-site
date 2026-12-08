import axios from "axios";

import { getCookie, setCookie } from "../utils/cookie";
import demoAdapter from "../demo/demoAdapter";

// Demo mode: with no backend URL configured (e.g. the GitHub Pages build),
// requests are answered in the browser by a mock API with sample tours.
export const IS_DEMO =
  import.meta.env.VITE_DEMO === "true" || !import.meta.env.VITE_BASE_URL;

const api = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  ...(IS_DEMO && { adapter: demoAdapter }),
});

api.interceptors.request.use(
  (request) => {
    const accessToken = getCookie("accessToken");
    if (accessToken) {
      request.headers["Authorization"] = `Bearer ${accessToken}`;
    }
    return request;
  },
  (error) => {
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const orginialRequest = error.config;
    if (
      (error.response?.status === 401 || error.response?.status === 403) &&
      orginialRequest &&
      !orginialRequest._retry
    ) {
      orginialRequest._retry = true;

      const res = await getNewTokens();
      if (res?.response?.status === 201) {
        setCookie("accessToken", res?.response?.data.accessToken, 30);
        setCookie("refreshToken", res?.response?.data.refreshToken, 360);
        return api(orginialRequest);
      } else {
        setCookie("accessToken", "", 0);
        setCookie("refreshToken", "", 0);
      }
    }
    return Promise.reject(error.response.data);
  },
);

export default api;

const getNewTokens = async () => {
  if (IS_DEMO) return; // the demo API never issues refresh tokens
  const refreshToken = getCookie("refreshToken");
  if (!refreshToken) return;

  try {
    const response = await axios.post(
      `${import.meta.env.VITE_BASE_URL}auth/refresh-token`,
      {
        refreshToken,
      },
    );
    return { response };
  } catch (error) {
    setCookie("accessToken", "", 0);
    setCookie("refreshToken", "", 0);
    return { error };
  }
};
