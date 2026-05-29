"use client";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Truck, Wrench, MapPin } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative min-h-screen w-full flex flex-col justify-center items-center text-center gap-6 overflow-x-hidden no-scrollbar ">
      {/* Background with 50% Overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{ backgroundImage: "url('/3cat.jpg')" }}
      >
        <div className="absolute inset-0 bg-black/50" />
      </div>
      <motion.div
        initial={{ y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.4 }}
        transition={{ duration: 1, ease: "easeInOut" }}
        className="relative flex flex-col justify-center items-center px-9"
      >
        <div className=" text-center m-3 ">
          <p className="text-orange-400 font-bold tracking-widest mb-4 uppercase ">
            Built for contractors, farmers and logistics professionals
          </p>
          <h1 className="text-4xl md:text-7xl font-bold text-white mb-6 leading-tight font-serif">
            Heavy Equipment,Built to{" "}
            <mark className="bg-slate-900/80 text-white px-2 italic ">
              Perform.
            </mark>
          </h1>
          <p className=" text-gray-200 mb-8 font-mono mx-10 ">
            Stop tying up your capital in depreciating assets. Our mission is to
            provide on-demand access to premium trucks, agricultural and
            construction fleet solutions—allowing you to scale your operations
            instantly without the burden of maintenance or ownership costs.
          </p>

          <div className="flex flex-wrap gap-4 justify-center ">
            <Button
              size="lg"
              className="bg-slate-900/80 hover:bg-slate-950/80 rounded-lg px-4 shadow-xl shadow-orange-900/20 cursor-pointer"
            >
              Browse Vehicles
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-white border-white hover:bg-white  rounded-lg px-4 cursor-pointer"
            >
              Request a Quote
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Floating Info Bar */}
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: false, amount: 0.4 }}
        transition={{ duration: 1, ease: "easeInOut" }}
        className="absolute bottom-0 left-0 w-full bg-slate-900/80 p-6  "
      >
        <div className="container flex flex-wrap justify-around gap-4 text-white">
          <motion.div
            initial={{ x: 100 }}
            whileInView={{ x: 0 }}
            viewport={{ once: false, amount: 0.4 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="flex items-center gap-3"
          >
            <Truck className="text-orange-500" />
            <span>100+ Vehicles Available</span>
          </motion.div>
          <motion.div
            initial={{ x: 100 }}
            whileInView={{ x: 0 }}
            viewport={{ once: false, amount: 0.4 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="flex items-center gap-3"
          >
            <Wrench className="text-orange-500" />
            <span>Well Maintained Equipment</span>
          </motion.div>
          <motion.div
            initial={{ x: 100 }}
            whileInView={{ x: 0 }}
            viewport={{ once: false, amount: 0.4 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="flex items-center gap-3"
          >
            <MapPin className="text-orange-500" />
            <span>Nationwide Service</span>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
