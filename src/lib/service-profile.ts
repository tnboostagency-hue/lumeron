type Text = { en: string; ar: string };
const text = (en: string, ar: string): Text => ({ en, ar });
const offer = (en: string, ar: string, bodyEn: string, bodyAr: string) => ({
  name: text(en, ar), body: text(bodyEn, bodyAr),
});

// Lumeron Company Profile, “Our Services”: one source for public navigation and pages.
export const serviceProfile = [
  {
    id: "industrial", slug: "industrial", color: "#1a8077",
    name: text("Industrial Excellence", "التميّز الصناعي"),
    summary: text("Connect production, engineering and operations with Industry 4.0 capabilities.", "ربط الإنتاج والهندسة والتشغيل بتقنيات الثورة الصناعية الرابعة."),
    offerings: [
      offer("Smart Manufacturing", "التصنيع الذكي", "Manufacturing execution systems (MES) track production, equipment effectiveness and quality in real time.", "تتابع أنظمة تنفيذ التصنيع الإنتاج وفعالية المعدات والجودة لحظيًا."),
      offer("Product Lifecycle", "دورة حياة المنتج", "Product lifecycle management (PLM) connects product data from design to plant.", "تربط إدارة دورة حياة المنتج بياناته من التصميم إلى المصنع."),
      offer("Automation & OT/IIoT", "الأتمتة وتقنيات التشغيل وإنترنت الأشياء الصناعي", "Integrate PLCs, SCADA, sensors, edge systems and enterprise platforms across IT and OT.", "تكامل وحدات التحكم وأنظمة سكادا والمستشعرات وأنظمة الحافة ومنصات المؤسسات عبر تقنية المعلومات وتقنيات التشغيل."),
      offer("Digital Twin", "التوأم الرقمي", "Use virtual plant models to support predictive maintenance and energy efficiency.", "استخدام نماذج افتراضية للمصانع لدعم الصيانة التنبؤية وكفاءة الطاقة."),
      offer("Advanced Robotics", "الروبوتات المتقدمة", "Autonomous machines and humanoid robotics for industrial operations.", "آلات ذاتية التشغيل وروبوتات بشرية الشكل للعمليات الصناعية."),
    ],
  },
  {
    id: "smart-infra", slug: "smart-infrastructure", color: "#229388",
    name: text("Smart Infrastructure", "البنية التحتية الذكية"),
    summary: text("Build safer, connected sites, buildings and cities.", "تطوير مواقع ومبانٍ ومدن أكثر أمانًا وترابطًا."),
    offerings: [
      offer("Security & ELV Systems", "أنظمة الأمن والتيار الخفيف", "CCTV, access control, perimeter security and network infrastructure.", "كاميرات المراقبة والتحكم في الدخول وحماية المحيط والبنية التحتية للشبكات."),
      offer("Command & Control", "القيادة والتحكم", "Control rooms with AI-powered video analytics.", "غرف تحكم مزوّدة بتحليلات فيديو مدعومة بالذكاء الاصطناعي."),
      offer("Smart City Services", "خدمات المدن الذكية", "Intelligent traffic, smart parking, public safety and smart metering.", "إدارة ذكية للمرور والمواقف والسلامة العامة والعدادات الذكية."),
      offer("Intelligent Buildings", "المباني الذكية", "Building management, energy management and audiovisual conferencing.", "إدارة المباني والطاقة وأنظمة المؤتمرات الصوتية والمرئية."),
      offer("Private 5G & LTE", "شبكات الجيل الخامس وLTE الخاصة", "Secure private wireless, radio and satellite communications.", "اتصالات لاسلكية وإذاعية وفضائية خاصة وآمنة."),
    ],
  },
  {
    id: "data-centers", slug: "data-centers", color: "#229388",
    name: text("Data Center", "مراكز البيانات"),
    summary: text("Design, build and support sovereign, AI-ready digital capacity in Saudi Arabia.", "تصميم وبناء ودعم بنية رقمية سيادية جاهزة للذكاء الاصطناعي في السعودية."),
    offerings: [
      offer("Design & Build", "التصميم والتنفيذ", "Turnkey engineering, procurement and construction from site to power, cooling and go-live.", "الهندسة والتوريد والإنشاء بنظام تسليم المفتاح، من الموقع والطاقة والتبريد إلى بدء التشغيل."),
      offer("Colocation & Hosting", "الإيواء والاستضافة", "Rack space and hosted capacity in the Kingdom.", "مساحات رفوف وقدرات استضافة داخل المملكة."),
      offer("Cloud & Storage", "الحوسبة السحابية والتخزين", "Sovereign and hybrid infrastructure, platforms and storage.", "بنية تحتية ومنصات وتخزين سحابي سيادي وهجين."),
      offer("Backup & Recovery", "النسخ الاحتياطي والتعافي", "Backup, disaster recovery and protected data vaults.", "النسخ الاحتياطي والتعافي من الكوارث وخزائن بيانات محمية."),
      offer("IT & Network Supply", "توريد تقنية المعلومات والشبكات", "Servers, storage and networking equipment from vendors.", "توريد الخوادم وأنظمة التخزين ومعدات الشبكات من الموردين."),
      offer("CxA", "جهة التشغيل التجريبي المستقلة", "Independent commissioning authority services.", "خدمات جهة مستقلة للتحقق من جاهزية الأنظمة للتشغيل."),
    ],
  },
  {
    id: "cybersecurity", slug: "cybersecurity", color: "#3ec8ba",
    name: text("Cybersecurity", "الأمن السيبراني"),
    summary: text("Protect enterprise IT and industrial operational technology.", "حماية تقنية المعلومات المؤسسية وتقنيات التشغيل الصناعي."),
    offerings: [
      offer("Managed SOC", "مركز عمليات أمنية مُدار", "24/7 threat monitoring, detection and response.", "مراقبة التهديدات واكتشافها والاستجابة لها على مدار الساعة."),
      offer("OT Security", "أمن تقنيات التشغيل", "Protect industrial networks and control systems.", "حماية الشبكات الصناعية وأنظمة التحكم."),
      offer("Zero Trust Access", "الوصول وفق مبدأ انعدام الثقة", "Secure access to applications and data for users wherever they work.", "تأمين وصول المستخدمين إلى التطبيقات والبيانات أينما عملوا."),
      offer("Offensive Security", "اختبارات الأمن الهجومي", "Authorized penetration testing and red-team assessments.", "اختبارات اختراق مصرح بها وتقييمات فرق الاختبار الهجومي."),
      offer("GRC & Awareness", "الحوكمة والمخاطر والامتثال والتوعية", "NCA, SAMA and PDPL readiness, staff training and awareness.", "الاستعداد لمتطلبات الهيئة الوطنية للأمن السيبراني والبنك المركزي ونظام حماية البيانات الشخصية، مع تدريب الموظفين وتوعيتهم."),
    ],
  },
  {
    id: "managed-services", slug: "managed-services", color: "#1a8077",
    name: text("Managed Services", "الخدمات المُدارة"),
    summary: text("Keep network, infrastructure and workplace technology running with accountable operations and support.", "استمرارية تشغيل الشبكات والبنية التحتية وتقنيات بيئة العمل عبر التشغيل والدعم المُدارَين."),
    offerings: [
      offer("Managed NOC", "مركز عمليات شبكات مُدار", "24/7 network and infrastructure monitoring.", "مراقبة الشبكات والبنية التحتية على مدار الساعة."),
      offer("O&M Services", "خدمات التشغيل والصيانة", "SLA-based upkeep of IT, ELV and audiovisual systems.", "تشغيل وصيانة تقنية المعلومات والتيار الخفيف والأنظمة الصوتية والمرئية وفق اتفاقيات مستوى الخدمة."),
      offer("Service Desk", "مكتب الدعم الفني", "End-user support and IT helpdesk.", "دعم المستخدمين وخدمات المساعدة في تقنية المعلومات."),
      offer("Modern Workplace", "بيئة العمل الحديثة", "Microsoft 365, cloud services and software licensing.", "مايكروسوفت 365 والخدمات السحابية وتراخيص البرمجيات."),
      offer("Multi-vendor Support", "الدعم متعدد الموردين", "Coordinate support across vendors under one SLA.", "تنسيق الدعم بين الموردين ضمن اتفاقية موحّدة لمستوى الخدمة."),
    ],
  },
] as const;

export type ServiceProfile = (typeof serviceProfile)[number];
export type ServiceSlug = ServiceProfile["slug"];
export const serviceHref = (slug: ServiceSlug) => `/services/${slug}`;
