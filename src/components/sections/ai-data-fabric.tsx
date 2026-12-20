"use client";

import { useLanguage } from "@/context/LanguageContext";

export default function AiDataFabric() {
  const { lang } = useLanguage();
  const ar = lang === "ar";
  return (
    <section id="ai-data" dir={ar ? "rtl" : "ltr"} className="scroll-mt-24 border-y border-[#dbece9] bg-gradient-to-br from-[#eaf8f6] to-white px-6 py-14 md:px-10 md:py-20">
      <div className="mx-auto max-w-6xl">
        <p className="text-xs font-bold tracking-wider text-[#206b65]">{ar ? "عبر المحاور الخمسة" : "ACROSS ALL FIVE PILLARS"}</p>
        <h2 className="mt-3 text-3xl font-bold leading-tight text-[#111827] md:text-5xl">
          {ar ? "منظومة الذكاء الاصطناعي والبيانات" : "AI & Data Intelligence Fabric"}
        </h2>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-slate-600">
          {ar ? "تحليلات الفيديو والصيانة التنبؤية ومنصات البيانات ودعم القرار قدرات مدمجة في خدماتنا." : "Video analytics, predictive maintenance, data platforms and decision support are embedded across our services."}
        </p>
      </div>
    </section>
  );
}
