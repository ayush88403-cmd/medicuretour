import { useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { buildWhatsAppChatUrl } from '@/utils/whatsapp';
import './WhatsAppFloat.scss';

export default function WhatsAppFloat() {
  const { pathname } = useLocation();
  const { cms } = useCms();

  // Inner pages only — preserve approved homepage completely unchanged
  if (pathname === '/') {
    return null;
  }

  const isTravelTrack =
    pathname.startsWith('/services/travel-logistics') || pathname.startsWith('/travel');
  const message = isTravelTrack ? cms.whatsapp?.travelMessage : cms.whatsapp?.medicalMessage;
  const chatUrl = buildWhatsAppChatUrl(cms.whatsapp?.number, message);

  // Hide completely when business WhatsApp number is missing or still a placeholder
  if (!chatUrl) {
    return null;
  }

  return (
    <a
      href={chatUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="wa-float"
      aria-label="Chat with MedicureTour on WhatsApp"
    >
      <MessageCircle size={20} aria-hidden="true" />
      <span>Chat on WhatsApp</span>
    </a>
  );
}
