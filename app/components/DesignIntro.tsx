import { useLang } from "../context/lang";

export function DesignRole() {
  const { lang } = useLang();
  return lang === "zh" ? "全栈设计师" : (
    <span style={{ fontFamily: "var(--font-newsreader),serif", fontStyle: "italic", fontWeight: 200 }}>
      Full-stack designer
    </span>
  );
}

export function DesignIntro({ inlineRole = false }: { inlineRole?: boolean }) {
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
    <>{inlineRole && <><DesignRole />，</>}在深圳生活和工作，负责 {company} 的设计。</>
  ) : (
    <>{inlineRole ? <><DesignRole /> based</> : "Based"} in Shenzhen. Head of Design at {company}.<br />The form each project takes depends on what it needs to say.</>
  );
}
