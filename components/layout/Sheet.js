"use client";
import { motion } from "framer-motion";
import { X } from "lucide-react";

export default function Sheet({ children, onClose, title }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 bg-black/70 z-50 flex items-end justify-center"
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-stone-900 w-full max-w-md rounded-t-3xl p-5 max-h-[85vh] overflow-y-auto border-t border-stone-800"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold">{title}</h2>
          <button onClick={onClose} className="text-stone-500 hover:text-white"><X size={22} /></button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}
