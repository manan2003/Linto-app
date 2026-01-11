
import axios from "axios";
import { supabase } from "../config/supabaseClient";

const BASE_URL = "http://localhost:4000/api";

const axiosPrivate = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

axiosPrivate.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession();

  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }

  return config;
});

axiosPrivate.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error?.response?.status === 401) {
      console.log("Token expired or invalid");
    }
    return Promise.reject(error);
  }
);

export default axiosPrivate;
