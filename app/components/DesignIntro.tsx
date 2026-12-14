import { useLang } from "../context/lang";

export function DesignRole() {
  const { lang } = useLang();
  return lang === "zh" ? "全栈设计师" : "Full-stack designer";
}

export function DesignIntro() {
  const { lang } = useLang();
  const company = (
    <a
      href="https://slashvibe.ai/"
      target="_blank"
      rel="noopener noreferrer"
      style={{ color: "var(--dark)", textDecoration: "underline", textDecorationThickness: "1px", textUnderlineOffset: "0.16em" }}
    >SlashVibe</a>
  );

  return lang === "zh" ? (
    <>常驻深圳，现任 {company} 设计负责人。<br />先想清楚要表达什么，再决定用什么形式。</>
  ) : (
    <>Based in Shenzhen. Head of Design at {company}.<br />The form each project takes depends on what it needs to say.</>
  );
}
