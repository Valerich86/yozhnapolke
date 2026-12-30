import { IoMailSharp } from "react-icons/io5";

export default function MailLink() {
  return (
    <a
      className="ml-2"
      href="mailto:slothstudio@mail.ru"
      target="_blank"
    >
      <IoMailSharp size={30}/>
    </a>
  );
}
