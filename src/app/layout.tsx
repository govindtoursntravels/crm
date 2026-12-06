import "./globals.css";
export const metadata = { title: "Govind Tours CRM", description: "Govind Tours business management CRM" };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="en"><body>{children}</body></html>; }