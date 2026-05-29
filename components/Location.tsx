"use client"

import React from "react"
import { motion } from "framer-motion"
import { Map, Drill, Navigation, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"

export default function Location() {
  const branches = [
    { name: "Central Warehouse A-1", address: "1422 Machinery Blvd, Illinois", status: "Open Now", isOpen: true },
    { name: "North Logistics Hub", address: "88 Industrial Dr, Chicago", status: "Open Now", isOpen: true },
    { name: "South Shore Depot", address: "400 Harbor Way, Illinois", status: "Closed - Opens 8AM", isOpen: false },
    { name: "West Gate Yard", address: "55 Terminal Rd, Illinois", status: "Open Now", isOpen: true },
  ]

  return (
    <div className="w-85%   bg-zinc-50 dark:bg-zinc-950 px-8 flex flex-col gap-6 border-l border-zinc-200 dark:border-zinc-800 ">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black uppercase tracking-tight italic  text-zinc-900 dark:text-zinc-100">
          Branch Locations
        </h2>
        <Map className="text-orange-600 h-5 w-5" />
      </div>

      {/* Map Preview */}
      <motion.div 
        whileHover="hover"
        className="h-64 cursor-pointer bg-zinc-200 rounded-lg relative overflow-hidden group shrink-0"
      >
        <motion.div 
          variants={{ hover: { scale: 1.05, filter: "grayscale(0%)" } }}
          className="absolute cursor-pointer inset-0 grayscale opacity-80 transition-all duration-700 bg-cover bg-center"
          style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuBpFxKTPq6PuBn4n8p6iCH7SndPmTbsI0TMCouwm1rETKjRwpqitZYM7GWPFP9licU7nxVGel4NCkcOam63fQHRNdGtV1VN9F0Aw5gKdK-6Ie-1LdLp5BxRJbRfAfnLBJt0HnICWRG70_ol0_dn0o4URGYb43GjRid4CdnoFvTbEn2fKfHnbw_HiZWeYNL26XJHDpi7niprNkrh4rrmOpLEKgY-Bu3PS8Uco8N8an1eLPZqr1nIlFKoi-0qVaa-PfXtygiWeePxwdRY')" }}
        />
        
        {/* Animated Marker */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div 
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className="w-10 h-10 bg-linear-to-tr from-orange-600 to-amber-500 rounded-full flex items-center justify-center border-2 border-white shadow-2xl"
          >
            <Drill className="text-white h-5 w-5" />
          </motion.div>
          <div className="absolute w-12 h-12 bg-orange-600/30 rounded-full animate-ping" />
        </div>

        {/* Floating Label */}
        <div className="absolute bottom-4 left-4 right-4 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md p-3 rounded-md border border-white/20">
          <p className="text-[9px] font-black text-orange-600 tracking-widest uppercase mb-0.5">Primary Hub</p>
          <p className="font-bold text-xs uppercase text-zinc-900 dark:text-zinc-100">Kagera Industrial District East</p>
        </div>
      </motion.div>

      {/* Locations List */}
      <ScrollArea className="flex-1 pr-4 -mr-4">
        <div className="space-y-3">
          {branches.map((branch, idx) => (
            <motion.div 
              key={idx}
              whileHover={{ x: 5 }}
              className={`p-4 bg-white dark:bg-zinc-900 border-l-4 transition-all cursor-pointer shadow-sm hover:shadow-md ${
                branch.isOpen ? "border-orange-600" : "border-zinc-300 dark:border-zinc-700"
              }`}
            >
              <h4 className="font-black text-sm uppercase mb-1 flex items-center justify-between">
                {branch.name}
                <Navigation className="h-3 w-3 text-zinc-400" />
              </h4>
              <p className="text-[11px] text-zinc-500 font-medium mb-3">{branch.address}</p>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${branch.isOpen ? "bg-orange-600 animate-pulse" : "bg-zinc-400"}`} />
                <span className={`text-[10px] font-bold uppercase tracking-wider ${branch.isOpen ? "text-orange-600" : "text-zinc-500"}`}>
                  {branch.status}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </ScrollArea>

      {/* Action Button */}
      <Button 
        variant="outline" 
        className="mt-auto w-full py-6 border-2 border-dashed cursor-pointer border-zinc-200 dark:border-zinc-800 text-zinc-500 font-black text-[10px] uppercase tracking-widest
         hover:border-orange-600 hover:text-orange-600 hover:bg-orange-50 transition-all rounded-none"
      >
        View All 12 Locations
      </Button>
    </div>
  )
}
