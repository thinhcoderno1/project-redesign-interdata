"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { christmasMinigameEndsAt } from "@/data/promotions";

const ChristmasMinigamePopup = dynamic(
  () =>
    import("./christmas-minigame-popup").then(
      (module) => module.ChristmasMinigamePopup,
    ),
  { ssr: false },
);

const subscribe = () => () => {};
const isRunning = () => Date.now() < christmasMinigameEndsAt;
const serverSnapshot = () => false;

/** Chỉ tải mã của popup khi minigame còn diễn ra. */
export function ChristmasMinigameLoader() {
  const running = useSyncExternalStore(subscribe, isRunning, serverSnapshot);
  return running ? <ChristmasMinigamePopup /> : null;
}
