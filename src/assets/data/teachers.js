// Teacher profiles. Edit this file to add your real teachers.
// - `placeholder: true` shows the card as "profile coming soon" (no invented names or credentials).
// - Replace with real details, set placeholder to false, and optionally add `photo: "/assets/teachers/name.jpg"`.
// - `courses` lists course ids this teacher teaches (links appear on their profile).

export const TEACHERS = [
  {
    id: "ahmer-khalil", placeholder: false,
    name: "Ahmer Khalil",
    role: { en: "Founder · Quran, Arabic & Islamic Studies", ar: "المؤسس · القرآن والعربية والدراسات الإسلامية", ur: "بانی · قرآن، عربی اور اسلامیات" },
    langs: ["English", "العربية", "اردو"],
    credentials: [
      "Islamic scholar (Aalim), Jamia Baitussalam, Karachi",
      "BS Education, University of Karachi",
      "2 years classroom teaching, Baitussalam Link Road Campus",
      "1 year live online teaching (Zoom, Teams, Google Meet)",
    ],
    bio: {
      en: "Ahmer founded Al-Bayan to bring clear, values-based teaching to families everywhere. A trained Islamic scholar and education graduate, he teaches Quran, Arabic and Islamic Studies and oversees teaching quality across the academy.",
      ar: "أسس أحمر أكاديمية البيان ليقدّم تعليمًا واضحًا قائمًا على القيم للعائلات في كل مكان. وهو عالم شرعي متخرج في التربية، يدرّس القرآن والعربية والدراسات الإسلامية ويشرف على جودة التدريس في الأكاديمية.",
      ur: "احمر نے البیان کی بنیاد رکھی تاکہ ہر جگہ کے خاندانوں تک واضح اور اقدار پر مبنی تعلیم پہنچے۔ تربیت یافتہ عالمِ دین اور ایجوکیشن گریجویٹ ہیں، قرآن، عربی اور اسلامیات پڑھاتے ہیں اور اکیڈمی میں تدریس کے معیار کی نگرانی کرتے ہیں۔",
    },
    courses: ["quran-tajweed", "hifz-programme", "arabic-language", "arabic-for-kids", "islamic-studies", "o-level-national"],
  },
  { id: "cambridge-mathematics", placeholder: true, name: "Cambridge Mathematics Specialist",
    role: { en: "O Level, IGCSE & A Level Mathematics", ar: "رياضيات O Level وIGCSE وA Level", ur: "O لیول، IGCSE اور A لیول ریاضی" },
    courses: ["o-level-mathematics", "a-level-mathematics"] },
  { id: "cambridge-sciences", placeholder: true, name: "Cambridge Sciences Specialist",
    role: { en: "Physics, Chemistry & Biology", ar: "الفيزياء والكيمياء والأحياء", ur: "فزکس، کیمسٹری اور بائیولوجی" },
    courses: ["o-level-sciences", "a-level-sciences"] },
  { id: "english-ielts-lead", placeholder: true, name: "English & IELTS Lead",
    role: { en: "English Language, IELTS & Public Speaking", ar: "اللغة الإنجليزية وIELTS والخطابة", ur: "انگریزی، IELTS اور پبلک اسپیکنگ" },
    courses: ["o-level-english", "ielts-prep", "spoken-english", "business-english", "public-speaking-debate"] },
  { id: "commerce-specialist", placeholder: true, name: "Economics & Business Specialist",
    role: { en: "Economics, Business & Accounting", ar: "الاقتصاد والأعمال والمحاسبة", ur: "اکنامکس، بزنس اور اکاؤنٹنگ" },
    courses: ["o-level-commerce", "a-level-commerce", "project-management"] },
  { id: "technology-lead", placeholder: true, name: "Technology & AI Lead",
    role: { en: "Computer Science, Coding, Data & AI", ar: "علوم الحاسوب والبرمجة والبيانات والذكاء الاصطناعي", ur: "کمپیوٹر سائنس، کوڈنگ، ڈیٹا اور AI" },
    courses: ["o-level-computer-science", "web-development", "python-data", "excel-power-bi-sql", "kids-coding-robotics", "ai-tools", "ai-for-business-owners"] },
  { id: "languages-teacher", placeholder: true, name: "European Languages Teacher",
    role: { en: "French & German", ar: "الفرنسية والألمانية", ur: "فرانسیسی اور جرمن" },
    courses: ["french-language", "german-language"] },
];
