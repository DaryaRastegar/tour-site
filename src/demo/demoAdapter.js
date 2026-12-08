// Demo mode: a small in-browser mock of the Torino REST API.
// When no VITE_BASE_URL is set (e.g. the GitHub Pages build), axios uses this
// adapter instead of the network, so the whole app can be tried without a backend.
// Data the user creates (profile, basket, orders) is kept in localStorage.
import { AxiosError } from "axios";
import { getCookie } from "../utils/cookie";
import { demoTours } from "./demoData";

const STORE_KEY = "torino-demo-store";
const DEMO_CODE = "123456";

const emptyProfile = (mobile = "") => ({
  id: "demo-user-1",
  mobile,
  email: "",
  fullName: "",
  gender: "",
  birthDate: "",
  nationalCode: "",
  payment: { shaba_code: "", debitCard_code: "", accountIdentifier: "" },
});

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || {};
  } catch {
    return {};
  }
};

const save = (store) => {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    // storage may be unavailable (private mode) — demo still works in memory
  }
};

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

const ok = (config, data, status = 200) => ({
  data,
  status,
  statusText: "OK",
  headers: {},
  config,
  request: {},
});

const fail = (config, status, message) => {
  const response = { data: { message }, status, statusText: message, headers: {}, config };
  throw new AxiosError(message, String(status), config, {}, response);
};

const isLoggedIn = () => Boolean(getCookie("accessToken"));

const parseBody = (data) => {
  if (!data) return {};
  if (typeof data === "string") {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data;
};

const filterTours = (params = {}) =>
  demoTours.filter((tour) => {
    if (params.originId && tour.origin.id !== String(params.originId)) return false;
    if (params.destinationId && tour.destination.id !== String(params.destinationId)) return false;
    if (typeof params.startDate === "string" && params.startDate) {
      const from = new Date(params.startDate);
      from.setHours(0, 0, 0, 0);
      if (new Date(tour.startDate) < from) return false;
    }
    return true;
  });

export default async function demoAdapter(config) {
  await delay();
  const method = (config.method || "get").toLowerCase();
  const url = (config.url || "").replace(/^\/+/, "");
  const body = parseBody(config.data);
  const store = load();

  // ---- public endpoints ----
  if (method === "get" && url === "tour") return ok(config, filterTours(config.params));

  if (method === "get" && url.startsWith("tour/")) {
    const tour = demoTours.find((t) => t.id === url.slice(5));
    return tour ? ok(config, tour) : fail(config, 404, "Tour not found");
  }

  if (method === "post" && url === "auth/send-otp") {
    store.pendingMobile = body.mobile;
    save(store);
    return ok(config, { message: "کد تایید ارسال شد (حالت دمو)", code: DEMO_CODE }, 201);
  }

  if (method === "post" && url === "auth/check-otp") {
    if (body.code !== DEMO_CODE) return fail(config, 401, "کد وارد شده صحیح نیست");
    const mobile = body.mobile || store.pendingMobile || "";
    store.profile = store.profile?.mobile === mobile ? store.profile : emptyProfile(mobile);
    save(store);
    return ok(config, { accessToken: "demo-access-token", refreshToken: "demo-refresh-token", user: store.profile }, 200);
  }

  // ---- endpoints that need a signed-in user ----
  if (!isLoggedIn()) return fail(config, 401, "Unauthorized");
  const profile = store.profile || emptyProfile();

  if (method === "get" && url === "user/profile") return ok(config, profile);

  if (method === "put" && url === "user/profile") {
    store.profile = { ...profile, ...body };
    save(store);
    return ok(config, store.profile);
  }

  if (method === "put" && url.startsWith("basket/")) {
    const tour = demoTours.find((t) => t.id === url.slice(7));
    if (!tour) return fail(config, 404, "Tour not found");
    store.basket = tour.id;
    save(store);
    return ok(config, { message: "Tour added to basket" });
  }

  if (method === "get" && url === "basket") {
    const tour = demoTours.find((t) => t.id === store.basket);
    return tour ? ok(config, tour) : fail(config, 404, "Basket is empty");
  }

  if (method === "post" && url === "order") {
    const tour = demoTours.find((t) => t.id === store.basket);
    if (!tour) return fail(config, 400, "Basket is empty");
    const now = new Date().toISOString();
    store.orders = [...(store.orders || []), tour.id];
    store.transactions = [
      ...(store.transactions || []),
      { id: `txn-${Date.now()}`, type: "Purchase", amount: tour.price, createdAt: now },
    ];
    store.basket = null;
    save(store);
    return ok(config, { message: "Order placed" }, 201);
  }

  if (method === "get" && url === "user/tours") {
    const tours = (store.orders || []).map((id) => demoTours.find((t) => t.id === id)).filter(Boolean);
    return ok(config, tours);
  }

  if (method === "get" && url === "user/transactions") return ok(config, store.transactions || []);

  return fail(config, 404, `Demo mode: no mock for ${method.toUpperCase()} /${url}`);
}
