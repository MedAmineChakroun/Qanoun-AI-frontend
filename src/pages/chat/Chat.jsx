import React from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet } from 'react-router-dom';
import SideBar from '@/components/chat/sideBar/SideBar.jsx';
import { WebSocketProvider } from '@/context/webSocketContext.jsx';
import NavChat from '@/components/chat/navbar/NavChat.jsx';

function Chat() {
  const { t } = useTranslation();
  document.title = `${t('nav.chat')} - Qanoun-AI`;
  return (
    <WebSocketProvider>
      {/* La mise en page du chat reste de gauche à droite ; le texte arabe, lui, se lit de droite à gauche (dir="auto"). */}
      <div className="flex h-screen " dir="ltr">
        <SideBar />
        <div className="w-full flex flex-col h-screen">
          <NavChat />
          <div className="mt-16">
            <Outlet />
          </div>
        </div>
      </div>
    </WebSocketProvider>
  );
}

export default Chat;
