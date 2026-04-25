import { MessageCircle } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";

export function WhatsAppFloat() {
  const { settings } = useSettings();
  const phone = settings.contact_json.whatsapp || settings.contact_json.phone;
  const cleanPhone = phone ? phone.replace(/\D/g, "") : "";

  if (!settings.toggles_json.show_whatsapp || !cleanPhone) return null;

  return (
    <a
      href={`https://wa.me/${cleanPhone}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-6 right-6 z-40 bg-[#25D366] hover:bg-[#20bd5a] text-white p-4 rounded-full shadow-lg transition-transform hover:scale-110"
    >
      <MessageCircle size={22} />
    </a>
  );
}