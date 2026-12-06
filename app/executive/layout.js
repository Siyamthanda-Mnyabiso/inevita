export const metadata = {
  title: "Admin | Inevita",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }) {
  return <div className="min-h-svh bg-[#f3f3f3] text-foreground">{children}</div>;
}
