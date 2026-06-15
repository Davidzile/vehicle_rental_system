"use client";
import React, { useRef, useState } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";

interface ImageUploadProps {
  value?: string | null;
  onChange: (url: string | null) => void;
  label?: string;
  square?: boolean;
  circle?: boolean;
}

export function ImageUpload({ value, onChange, label = "Upload Image", square = false, circle = false }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = (file: File | null | undefined) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    onChange(url);
    if (inputRef.current) {
      const dt = new DataTransfer();
      dt.items.add(file);
      inputRef.current.files = dt.files;
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
          {label}
        </label>
      )}

      {value ? (
        <div className={`relative overflow-hidden border-2 border-orange-200 ${circle ? "w-full max-w-[200px] aspect-square rounded-full mx-auto" : square ? "w-full aspect-square rounded-xl" : "w-full h-48 rounded-xl"}`}>
          <img src={value} alt="Preview" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => onChange(null)}
            className="absolute top-2 right-2 w-7 h-7 bg-red-600 text-white rounded-full flex items-center justify-center hover:bg-red-700 transition-colors shadow-md"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`${circle ? "w-full max-w-[200px] aspect-square rounded-full mx-auto" : square ? "w-full aspect-square rounded-xl" : "w-full h-40 rounded-xl"} border-2 border-dashed flex flex-col items-center justify-center gap-3 cursor-pointer transition-all ${
            dragging
              ? "border-orange-500 bg-orange-50"
              : "border-slate-200 dark:border-slate-700 hover:border-orange-400 hover:bg-slate-50 dark:hover:bg-slate-800/50"
          }`}
        >
          <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center">
            {dragging ? (
              <Upload className="text-orange-600" size={20} />
            ) : (
              <ImageIcon className="text-orange-600" size={20} />
            )}
          </div>
          <div className="text-center">
            <p className="font-black text-xs uppercase tracking-tight text-slate-700 dark:text-slate-300">
              {dragging ? "Drop image here" : "Click or drag to upload"}
            </p>
            <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">
              JPG, PNG, WEBP — max 5MB
            </p>
          </div>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpg,image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
    </div>
  );
}
