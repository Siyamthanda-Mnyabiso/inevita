import { Suspense } from "react";
import Cursor from "@/components/Cursor";
import SiteFooter from "@/components/SiteFooter";
import SiteNav from "@/components/SiteNav";
import SmoothScroll from "@/components/SmoothScroll";

export default function SiteLayout({ children }) {
  return (
    <>
      <SmoothScroll />
      <Cursor />
      <Suspense fallback={null}>
        <SiteNav />
      </Suspense>
      {children}
      <Suspense fallback={null}>
        <SiteFooter />
      </Suspense>
    </>
  );
}
