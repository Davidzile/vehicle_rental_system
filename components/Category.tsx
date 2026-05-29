"use client";
import React from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { Card, CardContent } from "./ui/card";
export default function Category() {
  return (
    <div className="w-full lg:px-30 px-5 overflow-hidden text-xl mb-10">
      <div
        id="logistic"
        className="flex flex-row gap-4 items-center justify-between flex-wrap p-4"
      >
        <motion.div
          initial={{ x: 50 }}
          whileInView={{ x: 0 }}
          viewport={{ once: false, amount: 0.4 }}
          transition={{ duration: 1 }}
          className="lg:w-1/3 xl:w-1/3 ml-10"
        >
          <div className="flex flex-row items-center text-xl gap-2 font-bold font-serif">
            <span className="text-4xl">🚚</span>
            <h4 className="">Trucks</h4>
          </div>
          <p className="font-mono text-muted-foreground pt-2 ">
            Streamline your supply chain with our versatile fleet. From
            long-haul logistics to local heavy-duty deliveries, these trucks are
            engineered for durability and maximum payload.
          </p>
        </motion.div>

        <motion.div
          initial={{ x: -50 }}
          whileInView={{ x: 0 }}
          viewport={{ once: false, amount: 0.4 }}
          transition={{ duration: 1 }}
          className="lg:w-1/2 xl:w-1/2   w-full p-5 "
        >
          <Card className="relative z-0 aspect-square h-100 w-100 xs:w-full sm:w-full border-2 border-slate-900/80 shadow-[-10px_10px_0px_2px_rgba(1,0,1,1)] shadow-slate-800  ">
            <div className="absolute inset-0 z-0 ">
              <Image
                src="/1Truck.png"
                alt="truck"
                width={150}
                height={68}
                className=" aspect-auto cursor-pointer object-cover hover:scale-105 w-full h-full transition-transform duration-500 "
              />
            </div>
          </Card>
        </motion.div>
      </div>

      <div
        id="agriculture"
        className="flex flex-row-reverse gap-4 items-center justify-between flex-wrap p-4"
      >
        <motion.div
          initial={{ y: 50 }}
          whileInView={{ y: 0 }}
          viewport={{ once: false, amount: 0.4 }}
          transition={{ duration: 1 }}
          className="lg:w-1/3 xl:w-1/3 ml-10"
        >
          <div className="flex flex-row items-center text-xl gap-2 font-bold font-serif">
            <span className="text-4xl">🚜</span>
            <h4 className="">Agriculture</h4>
          </div>
          <p className="font-mono text-muted-foreground pt-2 ">
            Modernize your farm with precision technology. Our agricultural
            equipment is built to handle the rigors of the field, helping you
            increase yields with less effort.
          </p>
        </motion.div>

        <motion.div
          initial={{ x: 50 }}
          whileInView={{ x: 0 }}
          viewport={{ once: false, amount: 0.4 }}
          transition={{ duration: 1 }}
          className="lg:w-1/2 xl:w-1/2   w-full p-5 "
        >
          <Card className="relative z-0 aspect-square h-100 w-100 xs:w-full sm:w-full border-2 border-slate-900/80 shadow-[-10px_10px_0px_2px_rgba(1,0,1,1)] shadow-slate-800  ">
            <div className="absolute inset-0 z-0 ">
              <Image
                src="/2Tractors.jpg"
                alt="truck"
                width={150}
                height={68}
                className=" aspect-auto cursor-pointer object-cover hover:scale-105 w-full h-full transition-transform duration-500 "
              />
            </div>
          </Card>
        </motion.div>
      </div>
      <div
        id="construction"
        className="flex flex-row items-center gap-4 justify-between flex-wrap p-4"
      >
        <motion.div
          initial={{ x: -50 }}
          whileInView={{ x: 0 }}
          viewport={{ once: false, amount: 0.4 }}
          transition={{ duration: 1 }}
          className="lg:w-1/3 xl:w-1/3 ml-10"
        >
          <div className="flex flex-row items-center text-xl gap-2 font-bold font-serif">
            <span className="text-4xl">🚜</span>
            <h4 className="">Construction</h4>
          </div>
          <p className="font-mono text-muted-foreground pt-2 ">
            Take on the toughest terrains with ease. Our high-performance
            excavators and earth-movers are designed for precision digging and
            demanding site preparation.
          </p>
        </motion.div>

        <motion.div
          initial={{ x: -50 }}
          whileInView={{ x: 0 }}
          viewport={{ once: false, amount: 0.4 }}
          transition={{ duration: 1 }}
          className="lg:w-1/2 xl:w-1/2  w-full pt-5 pr-10"
        >
          <Card className="relative z-0 aspect-square h-100 w-100 xs:w-full sm:w-full border-2 border-slate-900/80 shadow-[-10px_10px_0px_2px_rgba(1,0,1,1)] shadow-slate-800  ">
            <div className="absolute inset-0 z-0 ">
              <Image
                src="/cementer.jpg"
                alt="truck"
                width={150}
                height={68}
                className=" aspect-auto cursor-pointer object-cover hover:scale-105 w-full h-full transition-transform duration-500 "
              />
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
