import { TABS, type Tab } from "./questions";

/** Where the person is, in the page's address: a list, and a question of it. */
export interface Place {
  tab: Tab;
  id: string;
}

export function placeOf(path: string): Place {
  const [tab, id = ""] = path.split("/");
  const known = TABS.find((t) => t === tab);
  return { tab: known ?? "waiting", id: known ? id : "" };
}

export const pathOf = ({ tab, id }: Place) => (id ? `${tab}/${id}` : tab);
