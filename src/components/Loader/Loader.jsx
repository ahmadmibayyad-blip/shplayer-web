import React from 'react';
import logo from '../../assets/Image/wishlogo.png';

export default function Loader() {
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-ink-950" role="status" aria-label="Loading">
      <div className="relative flex items-center justify-center">
        <span className="absolute w-24 h-24 rounded-full border-2 border-white/10 border-t-sky-400 border-r-orange-400 animate-spin" />
        <img src={logo} alt="" className="w-12 h-12 object-contain animate-pulse" />
      </div>
    </div>
  );
}
