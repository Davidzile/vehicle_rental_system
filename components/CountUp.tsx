"use client";
import { useEffect, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";

export function CountUp({ value, duration = 2 }: { value: number | string; duration?: number }) {
  const numericValue =
    typeof value === "number"
      ? value
      : parseFloat(String(value).replace(/[^0-9.]/g, ""));

  const isNumeric = !isNaN(numericValue) && isFinite(numericValue);

  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => {
    if (typeof value === "string" && value.includes("%")) return `${Math.round(latest)}%`;
    if (typeof value === "string" && value.includes("$")) {
      const hasDecimal = value.includes(".");
      const formatted = hasDecimal ? latest.toFixed(1) : Math.round(latest);
      const suffix = value.toLowerCase().includes("k") ? "k" : "";
      return `$${formatted}${suffix}`;
    }
    return Math.round(latest).toLocaleString();
  });

  useEffect(() => {
    if (!isNumeric) return;
    const controls = animate(count, numericValue, { duration, ease: "easeOut" });
    return controls.stop;
  }, [numericValue, isNumeric, count, duration]);

  if (!isNumeric) return <span>{value}</span>;

  return <motion.span>{rounded}</motion.span>;
}
