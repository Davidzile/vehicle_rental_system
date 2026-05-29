"use client";
import { motion } from "framer-motion";
import { Settings2, Clock, HardHat, PhoneCall } from "lucide-react";
import { Card, CardDescription, CardTitle } from "./ui/card";
export default function Trust() {
  const rentalFeatures = [
    {
      id: 1,
      title: "Precision Maintained",
      description:
        "Every machine undergoes rigorous multi-point inspections and regular servicing to guarantee zero downtime.",
      icon: <Settings2 className="w-6 h-6 text-orange-600" />,
    },
    {
      id: 2,
      title: "Tailored Scheduling",
      description:
        "Adaptable rental terms ranging from single-day hire to long-term project-based contracts.",
      icon: <Clock className="w-6 h-6 text-blue-600" />,
    },
    {
      id: 3,
      title: "Certified Operators",
      description:
        "Access a network of highly skilled, safety-certified operators to handle your most complex tasks.",
      icon: <HardHat className="w-6 h-6 text-amber-600" />,
    },
    {
      id: 4,
      title: "Round-the-Clock Support",
      description:
        "Our dedicated technical team is on standby 24/7 to ensure your project stays on track.",
      icon: <PhoneCall className="w-6 h-6 text-emerald-600" />,
    },
  ];
  const duplicatedFeatures = [...rentalFeatures, ...rentalFeatures];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: false, amount: 0.4 }}
      transition={{ duration: 1, ease: "easeInOut" }}
      className=" overflow-hidden py-4 m-3 mask-[linear-gradient(to_right,transparent,white_5%,black_95%,transparent)]"
    >
      <motion.div
        animate={{ x: ["0%", "-50%"] }}
        transition={{ repeat: Infinity, duration: 40, ease: "linear" }}
        className="flex gap-4 w-max"
      >
        {duplicatedFeatures.map((feature, index) => (
          <Card
            key={index}
            className=" font-mono text-white w-80 shrink-0 px-4 my-2 border-2 shadow-sm shadow-orange-500 cursor-pointer hover:scale-105 bg-slate-900 "
          >
            <div className="flex flex-row gap-3 m-2">
              {feature.icon}
              <CardTitle className="">{feature.title}</CardTitle>{" "}
            </div>
            <CardDescription className=" px-2">
              {feature.description}
            </CardDescription>
          </Card>
        ))}
      </motion.div>
    </motion.div>
  );
}
