import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { FloatingWhatsApp } from 'react-floating-whatsapp';
import Navbar from '../Navbar/Navbar';
import Footer from '../Footer/Footer';
import logo from '../../assets/Image/wishlogo.png';

export const WHATSAPP_NUMBER = '+963962832182';

export default function LayOut() {
  const { pathname } = useLocation();
  const inDashboard = pathname.startsWith('/manageplaylist');

  useEffect(() => { if (!pathname.startsWith('/manageplaylist')) window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">
        <Outlet />
      </div>
      {!inDashboard && <Footer />}
      <FloatingWhatsApp
        phoneNumber={WHATSAPP_NUMBER}
        accountName="SH Player Support"
        avatar={logo}
        statusMessage="Typically replies within 1 hour"
        chatMessage="Hello! How can we help you?"
        allowEsc
        allowClickAway
        className="text-black"
        placeholder="Send us your problem"
      />
    </div>
  );
}
