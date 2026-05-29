import CallToAction from "@/components/CallToAction";
import Category from "@/components/Category";
import HeroFooter from "@/components/HeroFooter";
import HeroSection from "@/components/HeroSection";
import HerotopBar from "@/components/HerotopBar";
import HowItWork from "@/components/HowItWork";
import Trust from "@/components/Trust";
import Image from "next/image";

export default function Home() {
  return (
<main>
<HerotopBar />
<HeroSection/>
<Trust/>
<Category/>
<HowItWork/>
<CallToAction/>
<HeroFooter/>
</main>
  );
}
