"use client";
import { motion, Variants } from "framer-motion";
import {
  Truck,
  HardHat,
  Sprout,
  Boxes,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Facebook01Icon,
  Facebook02Icon,
  Github,
  Instagram,
  Linkedin01Icon,
  Twitter,
  X,
} from "@hugeicons/core-free-icons";
import Link from "next/link";
import siteConfig from "@/lib/siteConfig";

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.4, duration: 0.6 },
  },
};

export default function HeroFooter() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t-4 border-orange-500">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false }}
        variants={staggerContainer}
        className="max-w-8xl  mx-auto px-10 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-30"
      >
        <motion.div variants={fadeInUp} className="space-y-6">
          <Logo />
          <p className="text-sm leading-relaxed text-slate-400">
            High-performance machinery for the backbone of industry. Providing
            reliable rental solutions for construction sites, farms, and
            logistics hubs nationwide.
          </p>
          <div className="flex gap-4">
            {/* bad practice  */}
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-orange-500 cursor-pointer hover:text-black rounded"
            >
              <HugeiconsIcon icon={Linkedin01Icon} size={50} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-orange-500 cursor-pointer hover:text-black rounded"
            >
              <HugeiconsIcon icon={Facebook01Icon} size={50} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-orange-500 cursor-pointer hover:text-black rounded"
            >
              <HugeiconsIcon icon={Instagram} size={50} />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-orange-500 cursor-pointer hover:text-black rounded"
            >
              <HugeiconsIcon icon={Github} size={50} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-orange-500 cursor-pointer hover:text-black rounded"
            >
              <HugeiconsIcon icon={Twitter} size={50} />
            </Button>
          </div>
        </motion.div>

        {/* 2. Fleet Categories: Sector Specific */}
        <motion.div variants={fadeInUp} className="space-y-6">
          <h4 className="text-white font-bold uppercase tracking-widest text-xs border-l-2 border-orange-500 pl-3">
            Heavy Equipment
          </h4>
          <ul className="space-y-3 text-sm">
            {[
              {
                name: "Construction (Excavators, Cranes)",
                icon: <HardHat size={14} />,
                link: "/#construction",
              },
              {
                name: "Agriculture (Tractors, Harvesters)",
                icon: <Sprout size={14} />,
                link: "/#agriculture",
              },
              {
                name: "Logistics (Forklifts, Semis)",
                icon: <Truck size={14} />,
                link: "/#logistic",
              } 
            ].map((item) => (
              <li key={item.name}>
                <Link
                  href={item.link}
                  className="flex items-center font-m gap-2 transition-colors hover:text-[#f59e0b]"
                >
                  {item.icon} {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* 3. Operational Support */}
        <motion.div variants={fadeInUp} className="space-y-6">
          <h4 className="text-white font-bold uppercase tracking-widest text-xs border-l-2 border-orange-500 pl-3">
            Support & Safety
          </h4>
          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin size={18} className="text-orange-500 mt-1" />
              <span>{siteConfig.address}</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone size={18} className="text-orange-500" />
              <a href={`tel:${siteConfig.phone}`} className="text-orange-500 font-bold">{siteConfig.phone}</a>
            </div>
            <div className="pt-2">
              <Link href={siteConfig.safetyManualUrl} className="text-orange-500 hover:underline flex items-center gap-1">
                Download Safety Manuals <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Bottom Bar */}
      <div className="bg-black py-6">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] uppercase tracking-widest font-bold text-slate-600">
          <p>
            © {new Date().getFullYear()} DavFleet Rental Group. All Rights
            Reserved.
          </p>
          <div className="flex gap-8">
            <Link href={siteConfig.links.terms} className="hover:text-orange-500">Terms of Lease</Link>
            <Link href={siteConfig.links.insurance} className="hover:text-orange-500">Fleet Insurance</Link>
            <Link href={siteConfig.links.privacy} className="hover:text-orange-500">Privacy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
