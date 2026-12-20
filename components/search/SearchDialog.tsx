"use client";

import dynamic from "next/dynamic";
import { AnimatePresence } from "motion/react";

const loadPanel = () => import("./SearchPanel").then((mod) => mod.SearchPanel);

/**
 * The panel, its server action and its result rendering are only needed once
 * search is opened, so they are split into their own chunk and fetched then.
 */
const SearchPanel = dynamic(loadPanel);

/** Start fetching the panel ahead of time, e.g. when the pointer nears the trigger. */
export const preloadSearchPanel = () => void loadPanel();

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return <AnimatePresence>{open ? <SearchPanel onClose={onClose} /> : null}</AnimatePresence>;
}
