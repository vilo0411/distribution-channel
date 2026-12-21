import type { ChannelAdapter, ChannelName } from "../types.js";
import { facebook } from "./facebook.js";
import { instagram } from "./instagram.js";
import { threads } from "./threads.js";
import { youtube } from "./youtube.js";

export const adapters: Record<ChannelName, ChannelAdapter<any>> = {
  facebook,
  instagram,
  threads,
  youtube,
};
