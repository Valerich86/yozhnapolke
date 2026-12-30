import Logo from "./logo";

export default function Header() {
  return (
    <header className="x-spacing w-full fixed flex items-center h-15 bg-secondary text-primary overflow-hidden border-b border-c4 z-10">
      <nav className="flex items-center h-15 w-full">
        <Logo />
      </nav>
    </header>
  );
}
