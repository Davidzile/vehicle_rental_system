"use client";
import {motion} from "framer-motion";
import { Zap } from 'lucide-react'
import Link from "next/link";

export const Logo = () => {
  return (
    <motion.div
     animate={{x:[0,20,0]}}
     transition ={{repeat: Infinity, duration: 10, ease:"linear",}}>

   <Link href="/">
  <div className="flex items-center cursor-pointer ">
                    <div className="rounded-full ">
                    <Zap/>
                    </div>
                    <span className="text-2xl font-black text-slate-400 font-mono italic tracking-tighter uppercase ">
                      Daz<span className="text-orange-500 font-mono">Fleet</span>
                    </span>
        </div>  </Link> 
    </motion.div>
 
  )
}
