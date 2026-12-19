'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { ChatMessage, Traveller } from '@/types/cabcircle';
import { FIVE_SEATER_CAPACITY, MAX_CREW_SIZE } from '@/types/cabcircle';

interface CrewChatViewProps {
  traveller: Traveller;
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onBackToCrew: () => void;
  onLeaveChat?: () => void;
}

const QUICK_CHIPS = [
  'At pickup point',
  '5 mins away',
  'Share ride together?',
];

export function CrewChatView({
  traveller,
  messages,
  onSendMessage,
  onBackToCrew,
  onLeaveChat,
}: CrewChatViewProps) {
  const [draft, setDraft] = useState('');
  const [hasLeftChat, setHasLeftChat] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const followLatest = useRef(true);

  const hubLabel = traveller.hubName || 'Pickup area';
  const hubBadge = traveller.hubType === 'railway' ? 'Railway' : 'Airport';

  const joinedCount = traveller.members?.length || 1;
  const crewCapacity = traveller.vehicleSize === 5 ? FIVE_SEATER_CAPACITY : MAX_CREW_SIZE;
  const seatsLeft = Math.max(0, crewCapacity - joinedCount);
  const isFull = seatsLeft === 0;

  useEffect(() => {
    const scrollToLatest = () => {
      const container = messagesContainerRef.current;
      if (container && followLatest.current) container.scrollTop = container.scrollHeight;
    };

    scrollToLatest();
    const viewport = window.visualViewport;
    viewport?.addEventListener('resize', scrollToLatest);
    return () => viewport?.removeEventListener('resize', scrollToLatest);
  }, [messages, inputFocused]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || hasLeftChat) return;
    followLatest.current = true;
    onSendMessage(draft.trim());
    setDraft('');
  };

  const handleLeaveChatClick = () => {
    setHasLeftChat(true);
    onLeaveChat?.();
  };

  const handleRejoinChatClick = () => {
    setHasLeftChat(false);
  };

  return (
    <div className="flex flex-col h-full min-h-0 bg-white sm:rounded-3xl sm:border sm:border-[#E6E9EF] sm:shadow-sm overflow-hidden">
      <div className="px-3 py-2.5 bg-[#0D1F3C] text-white border-b border-[#C89D54]/30 shrink-0">
        <div className="flex flex-row items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 className="text-xs sm:text-sm font-bold truncate">
                {hubLabel} → {traveller.destination}
              </h3>
              <span className="text-[10px] font-bold bg-[#C89D54] text-[#0D1F3C] px-2 py-0.5 rounded-full shrink-0">
                {hubBadge}
              </span>
            </div>
            <p className="text-[11px] text-[#E5C285] truncate mt-0.5">
              {hasLeftChat
                ? 'You left this chat'
              : `${joinedCount}/${crewCapacity} passengers · ${isFull ? 'crew full' : `${seatsLeft} seats left`}`}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onBackToCrew}
              className="text-center text-[10px] sm:text-[11px] font-semibold bg-[#FBF6EC] text-[#0D1F3C] px-2 sm:px-2.5 py-1 rounded-full hover:bg-[#C89D54] transition cursor-pointer"
            >
              Crew ({joinedCount}/{crewCapacity})
            </button>

            {!hasLeftChat && (
              <button
                type="button"
                onClick={handleLeaveChatClick}
                className="text-center text-[10px] sm:text-[11px] font-bold bg-[#162E54] hover:bg-[#C89D54] text-[#E5C285] hover:text-[#0D1F3C] border border-[#C89D54]/40 px-2 sm:px-2.5 py-1 rounded-full transition cursor-pointer"
              >
                Leave Chat
              </button>
            )}
          </div>
        </div>
      </div>

      {hasLeftChat ? (
        <div className="flex-1 p-6 flex flex-col items-center justify-center text-center space-y-3 bg-[#F8FAFC]">
          <p className="text-sm font-bold text-[#0D1F3C]">You have left this chat</p>
          <p className="text-xs text-[#5C667A] max-w-[260px]">
            You won&apos;t send or receive live messages here unless you rejoin the chat.
          </p>
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleRejoinChatClick}
              className="bg-[#0D1F3C] hover:bg-[#162E54] text-white text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer"
            >
              Rejoin Chat
            </button>
            <button
              type="button"
              onClick={onBackToCrew}
              className="bg-white border border-[#DCE0E8] text-[#0D1F3C] text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer"
            >
              Back to Crew
            </button>
          </div>
        </div>
      ) : (
        <>
          <div
            ref={messagesContainerRef}
            onScroll={(event) => {
              const container = event.currentTarget;
              followLatest.current = container.scrollHeight - container.scrollTop - container.clientHeight < 48;
            }}
            className="flex-1 min-h-0 p-4 space-y-3 overflow-y-auto overscroll-contain bg-white">
            {messages.map((msg) =>
              msg.isSystem ? (
                <div key={msg.id} className="flex justify-center">
                  <span className="text-[11px] font-semibold bg-[#FBF6EC] text-[#0D1F3C] border border-[#C89D54]/40 px-3 py-1 rounded-full">
                    {msg.text}
                  </span>
                </div>
              ) : (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.isMe ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm ${
                      msg.isMe
                        ? 'bg-[#0D1F3C] text-white rounded-br-sm'
                        : 'bg-[#F5F6F8] text-[#111622] border border-[#E6E9EF] rounded-bl-sm'
                    }`}
                  >
                    <p className="break-words [overflow-wrap:anywhere]">{msg.text}</p>
                  </div>
                  <span className="text-[10px] text-[#5C667A] mt-1">
                    {msg.sender} · {msg.time}
                  </span>
                </div>
              )
            )}
          </div>

          {!inputFocused && <div className="px-3 py-2 bg-[#F5F6F8] flex gap-1.5 overflow-x-auto border-t border-[#E6E9EF] shrink-0">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  followLatest.current = true;
                  onSendMessage(chip);
                }}
                className="text-[11px] font-semibold bg-white border border-[#DCE0E8] hover:border-[#C89D54] text-[#0D1F3C] px-2.5 py-1 rounded-full whitespace-nowrap transition cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>}

          <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-[#E6E9EF] flex gap-2 shrink-0">
            <input
              type="text"
              aria-label="Message"
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Coordinate pickup spot..."
              className="min-w-0 flex-1 bg-[#F5F6F8] border border-[#DCE0E8] focus:border-[#0D1F3C] text-[#111622] rounded-xl px-3 py-2.5 text-base outline-none sm:px-3.5 sm:text-sm"
            />
            <button
              type="submit"
              onPointerDown={(event) => {
                if (inputFocused) event.preventDefault();
              }}
              className="shrink-0 bg-[#0D1F3C] hover:bg-[#162E54] text-white text-xs font-bold px-3 sm:px-4 rounded-xl transition cursor-pointer"
            >
              Send
            </button>
          </form>
        </>
      )}
    </div>
  );
}
