import { Button } from "@/components/ui/button"
import Image from "next/image"

export default function CallToAction() {
  return (
    <section className="relative py-35 px-6 overflow-hidden bg-slate-950">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <Image 
          src="/yellowTrucks.png" 
          alt="trucks" 
          width={150}
          height={68}
          className="w-full h-full object-cover opacity-40 grayscale"
        />
        <div className="absolute inset-0 bg-linear-to-r from-slate-950 via-slate-900/80 to-transparent" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto text-center ">
        <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
          Need Equipments for Your <span className="text-orange-600 italic">Next Project?</span> 
        </h2>
        <p className="mt-6  md:ml-26 text-lg md:text-xl font-mono  text-slate-300 max-w-2xl">
          Get started today and secure reliable machinery for your work.
           From heavy earthmovers to logistics fleets, we have you covered.
        </p>
         
        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center md:justify-center">
          <Button size="lg" className="text-lg px-8 py-7 rounded-lg cursor-pointer shadow-primary/20 transition-all hover:scale-105">
            Request a Rental Now
          </Button>
          <Button size="lg" variant="outline" className="text-lg px-8 py-7 cursor-pointer rounded-lg text-white border-white/20 hover:bg-white/10">
            View Price List
          </Button>
        </div>
      </div>
    </section>
  )
}
