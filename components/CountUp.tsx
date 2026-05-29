"use client";
import { useEffect, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";

export function CountUp({ value, duration = 2 }: { value: number | string, duration?: number }) {
  // Extract number from string (e.g., "$428.5k" -> 428.5)
  const numericValue = typeof value === "string" 
    ? parseFloat(value.replace(/[^0-9.]/g, "")) 
    : value;
    
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => {
   if (typeof value === "string" && value.includes("%")) {
    return `${Math.round(latest)}%`;
  }

  if (typeof value === "string" && value.includes("$")) {
    const hasDecimal = value.includes(".");
    const formattedNumber = hasDecimal ? latest.toFixed(1) : Math.round(latest);
    const suffix = value.toLowerCase().includes("k") ? "k" : "";
    return `$${formattedNumber}${suffix}`;
  }
    return Math.round(latest).toLocaleString();
  });

  useEffect(() => {
    const controls = animate(count, numericValue, { duration, ease: "easeOut" });
    return controls.stop;
  }, [numericValue, count, duration]);

  return <motion.span>{rounded}</motion.span>;
}