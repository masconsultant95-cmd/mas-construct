import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { WhatsAppFloat } from "../site/WhatsAppFloat";
import { ScrollToTop } from "../site/ScrollToTop";
import { ScrollRestore } from "../site/ScrollRestore";
import { Meta } from "../site/Meta";

export default function SiteLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Meta />
      <ScrollRestore />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFloat />
      <ScrollToTop />
    </div>
  );
}