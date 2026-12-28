"use client";

import { createContext } from "react";
import type { AnimationIntensity } from "@/types/wedding";

export const MotionIntensityContext = createContext<AnimationIntensity>("standard");
