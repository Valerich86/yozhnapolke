import { LiaCopyright } from "react-icons/lia";
import Logo from "./logo";
import MaxLink from "../socials/max";
import TelegramLink from "../socials/telegram";
import MailLink from "../socials/mail";
import PhoneLink from "../socials/phone";

export default function Footer() {
  return (
    <footer className="x-spacing py-10 mt-60 w-full bg-secondary text-primary border-t border-c4">
      <div className="w-full flex flex-wrap gap-5 items-center justify-center xl:justify-between">
        <div className="flex gap-2 items-baseline">
          <LiaCopyright size={25} />
          <Logo />
          <span className="-translate-y-1">2027</span>
        </div>
        <span>г.Пермь, Патриса Лумумбы,9</span>
        <PhoneLink />
        <MaxLink />
        <TelegramLink />
        <MailLink />
      </div>
    </footer>
  );
}
