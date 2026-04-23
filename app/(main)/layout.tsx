import { Nav } from "@/components/Nav";
import { SignOut } from "@/components/SignOut";

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <div className="mx-auto flex max-w-2xl justify-end px-4 pt-2">
        <SignOut />
      </div>
      <Nav />
      <main className="mx-auto max-w-2xl px-4 py-8">{children}</main>
    </>
  );
}
