import { Loader } from "lucide-react";

export default function Loading() {
  return (
   <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/60 backdrop-blur-md">
      <div className="flex flex-col items-center gap-3">
        {/* Large Lucide Loader with a smooth spin */}
        <Loader className="h-16 w-16 animate-spin text-blue-600" strokeWidth={1.5} />
        
        <h2 className="text-xl font-semibold text-gray-700 tracking-tight">
          Please wait...
        </h2>
      </div>
    </div>
  );
}