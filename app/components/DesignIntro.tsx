import { useLang } from "../context/lang";

export function DesignRole() {
  const { lang } = useLang();
  return lang === "zh" ? "跨学科设计师" : "Multidisciplinary designer";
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
    <>常驻深圳，现任 {company} 设计负责人。专注于 AI 硬件的品牌视觉、包装与产品界面设计。</>
  ) : (
    <>Based in Shenzhen, I’m Head of Design at {company}. My work spans brand identity, packaging and product interfaces for AI hardware.</>
  );
}
