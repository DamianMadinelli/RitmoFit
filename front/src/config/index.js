import Constants from "expo-constants";

const extra =
  (Constants && Constants.expoConfig && Constants.expoConfig.extra) || {};

const base = extra.BASE_URL;
if (!base) {
  // BASE_URL se define en el .env
  throw new Error("BASE_URL is required. Please set it in your .env file.");
}

export const BASE_URL = base;

export default {
  BASE_URL,
};
