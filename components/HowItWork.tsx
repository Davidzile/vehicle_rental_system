"use client";
import React from 'react'
import { Card,CardContent } from './ui/card';
import {motion} from "framer-motion";

export default function HowItWork() {
    const steps = [
  {
    number: "01",
    title: "Browse Equipment",
    description: "Explore our premium fleet of trucks, tractors and excavators tailored to your industry.",
    icon: "🚜"
  },
  {
    number: "02",
    title: "Select & Request",
    description: "Choose your rental dates and submit a request in just a few clicks.",
    icon: "📅"
  },
  {
    number: "03",
    title: "Get Approved",
    description: "Our logistics team reviews your request and confirms availability instantly.",
    icon: "✅"
  },
  {
    number: "04",
    title: "Start Your Project",
    description: "Receive your machinery on-site and get to work with 24/7 support.",
    icon: "🏗️"
  }
];

  return (
    <div>
    <section className="py-20 px-6 bg-slate-100/10">
      <div className="max-w-6xl mx-auto">
        
        <div className="text-center mb-16 font-mono ">
          <h2 className="  text-5xl font-extrabold font-serif tracking-tight">How It Works</h2>
          <p className="text-muted-foreground mt-4 text-lg">Four simple steps to get your project moving.</p>
        </div>

        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step) => (
            <motion.div 
            initial={{y:50}}
            whileInView={{y:0}}
            viewport={{once:false , amount:0.4}}
            transition={{duration:2}}
             key={step.number} className="relative group">
              
              <span className="absolute top-1 left-5 text-4xl font-black text-slate-500 group-hover:text-slate-900/80 transition-colors z-0">
                {step.number}
              </span>
              
              <Card className="relative z-10 bg-transparent border hover:scale-105 cursor-pointer shadow-none ">
                <CardContent className=" p-6">
                  <div className='flex flex-row items-center gap-4'>
                  <div className="text-4xl mb-4">{step.icon}</div>
                  <h3 className="text-xl font-bold mb-2 font-serif">{step.title}</h3>
                    </div>
     
                  <p className="text-muted-foreground leading-relaxed font-mono">
                    {step.description}
                  </p>
                </CardContent>
              </Card>
              
             
              {step.number !== "04" && (
                <div className="hidden lg:block absolute top-1/2 -right-4 w-8  bg-slate-200" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
    </div>
  )
}
