"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Layers3 } from "lucide-react";
import Navbar from "@/components/sections/navbar";
import Footer from "@/components/sections/footer";
import ContactModal from "@/components/sections/contact-modal";
import PageWrapper from "@/components/ui/page-wrapper";
import { useLanguage } from "@/context/LanguageContext";
import { serviceHref, serviceProfile, type ServiceSlug } from "@/lib/service-profile";

export default function ServiceProfilePage({ slug }: { slug: ServiceSlug }) {
  const service = serviceProfile.find((entry) => entry.slug === slug)!;
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const [open, setOpen] = useState(false);
  const index = serviceProfile.findIndex((entry) => entry.slug === slug) + 1;

  return (
    <>
      <Navbar />
      <ContactModal isOpen={open} onClose={() => setOpen(false)} />
      <PageWrapper>
        <main dir={ar ? "rtl" : "ltr"} className="bg-white text-[#111827]">
          <section className="relative isolate overflow-hidden border-b border-[#dbece9] bg-gradient-to-br from-white to-[#eaf8f6] px-6 pb-20 pt-36 sm:pt-44 md:px-10">
            <div aria-hidden="true" className="absolute -end-20 -top-28 -z-10 aspect-square w-[min(65vw,660px)] rounded-full border border-[#229388]/20 bg-[#3ec8ba]/10 shadow-[0_0_0_45px_rgba(62,200,186,0.08),0_0_0_90px_rgba(62,200,186,0.05)]" />
            <div className="mx-auto max-w-6xl">
              <Link className="inline-flex items-center gap-2 text-sm font-semibold text-[#206b65] hover:underline" href="/#services">
                <Layers3 size={17} aria-hidden="true" />
                {ar ? "خدمات لوميرون" : "Lumeron Services"}
              </Link>
              <div className="mt-10 flex items-center gap-4 text-xs font-bold text-[#206b65]">
                <span className="h-px w-10 bg-[#229388]" aria-hidden="true" />
                {ar ? "المحور" : "PILLAR"} {String(index).padStart(2, "0")} / 05
              </div>
              <h1 className="mt-4 max-w-5xl text-4xl font-bold leading-tight sm:text-6xl lg:text-7xl">{service.name[lang]}</h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 sm:text-xl">{service.summary[lang]}</p>
              <button className="btn-primary mt-10" onClick={() => setOpen(true)} type="button">
                {ar ? "تواصل معنا" : "Connect Now"}
              </button>
            </div>
          </section>
          <section className="mx-auto max-w-6xl px-6 py-16 md:px-10 md:py-24">
            <h2 className="mb-8 text-3xl font-bold sm:text-4xl">{ar ? "ما نقدّمه" : "What we offer"}</h2>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {service.offerings.map((item, i) => (
                <li key={item.name.en} className="rounded-2xl border border-[#dbece9] bg-[#f9fcfb] p-6 sm:p-7">
                  <div aria-hidden="true" className="mb-5 inline-flex rounded-lg bg-[#e5f6f3] px-3 py-1.5 text-xs font-bold text-[#206b65]">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <h3 className="text-xl font-bold leading-snug">{item.name[lang]}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">{item.body[lang]}</p>
                </li>
              ))}
            </ul>
          </section>
          <section className="border-y border-[#dbece9] bg-[#f5fbfa] px-6 py-14 md:px-10">
            <div className="mx-auto max-w-6xl">
              <h2 className="text-2xl font-bold">{ar ? "اكتشف المحاور الأخرى" : "Explore the other pillars"}</h2>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {serviceProfile.filter((entry) => entry.slug !== slug).map((entry) => (
                  <li key={entry.slug}>
                    <Link href={serviceHref(entry.slug)} className="flex h-full items-center justify-between gap-3 rounded-xl border border-[#dbece9] bg-white p-4 font-semibold text-[#206b65] transition-colors hover:border-[#229388]">
                      {entry.name[lang]} <ArrowUpRight className="shrink-0" size={18} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </main>
      </PageWrapper>
      <Footer />
    </>
  );
}
