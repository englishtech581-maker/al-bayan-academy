// Al-Bayan Global Academy — default course catalog.
// Each course has trilingual title/summary (en, ar, ur). Fees are premium-positioned suggestions in USD per month
// and can be changed from the Admin panel once the site is live.

export const TRACKS = [
  { id: "cambridge", icon: "🎓", color: "#7a1f2b",
    name: { en: "Cambridge O Level, IGCSE & A Level", ar: "كامبريدج O Level وIGCSE وA Level", ur: "کیمبرج O لیول، IGCSE اور A لیول" } },
  { id: "english", icon: "🗣️", color: "#2563eb",
    name: { en: "English & IELTS", ar: "الإنجليزية و IELTS", ur: "انگریزی اور IELTS" } },
  { id: "islamic", icon: "📖", color: "#0f766e",
    name: { en: "Quran, Arabic & Islamic Studies", ar: "القرآن والعربية والدراسات الإسلامية", ur: "قرآن، عربی اور اسلامیات" } },
  { id: "languages", icon: "🌐", color: "#1d4e89",
    name: { en: "World Languages", ar: "اللغات العالمية", ur: "عالمی زبانیں" } },
  { id: "tech", icon: "💻", color: "#7c3aed",
    name: { en: "Tech & AI Skills", ar: "التقنية ومهارات الذكاء الاصطناعي", ur: "ٹیکنالوجی اور AI اسکلز" } },
  { id: "business", icon: "🚀", color: "#c2410c",
    name: { en: "Freelancing & Business", ar: "العمل الحر والأعمال", ur: "فری لانسنگ اور بزنس" } },
];

export const COURSES = [
  // ── Cambridge O Level / IGCSE / A Level ─────────
  { id: "o-level-mathematics", track: "cambridge", level: "O Level / IGCSE", weeks: 36, fee: 65, sessions: "2 private 1:1 sessions / week",
    title: { en: "O Level & IGCSE Mathematics", ar: "الرياضيات — O Level وIGCSE", ur: "O لیول اور IGCSE ریاضی" },
    summary: {
      en: "Private tutoring for Mathematics (4024 / 0580) — full syllabus coverage, topical past papers and exam technique for an A*.",
      ar: "دروس خاصة في الرياضيات (4024 / 0580) — تغطية كاملة للمنهج وأوراق امتحانات سابقة ومهارات الامتحان لتحقيق A*.",
      ur: "ریاضی (4024 / 0580) کی پرائیویٹ ٹیوشن — مکمل سلیبس، ٹاپیکل پاسٹ پیپرز اور A* کے لیے امتحانی تکنیک۔" },
    outcomes: ["Master every syllabus topic", "Solve past papers under timed conditions", "Avoid the mistakes examiners penalise", "Monthly progress report for parents"],
    modules: ["Number & algebra", "Functions & graphs", "Geometry & mensuration", "Trigonometry & vectors", "Statistics & probability", "Past-paper bootcamp & mock exams"] },

  { id: "o-level-sciences", track: "cambridge", level: "O Level / IGCSE", weeks: 36, fee: 65, sessions: "2 private 1:1 sessions / week, per subject",
    title: { en: "O Level & IGCSE Physics, Chemistry & Biology", ar: "الفيزياء والكيمياء والأحياء — O Level وIGCSE", ur: "O لیول اور IGCSE فزکس، کیمسٹری اور بائیولوجی" },
    summary: {
      en: "Expert one-to-one science tutoring with concept animations, practical (ATP) preparation and examiner-style marking.",
      ar: "دروس علوم فردية مع شروحات مرئية للمفاهيم، وتحضير للجزء العملي (ATP)، وتصحيح بأسلوب المصححين.",
      ur: "ماہر اساتذہ سے سائنس کی انفرادی ٹیوشن — تصوراتی وضاحت، پریکٹیکل (ATP) کی تیاری اور ایگزامنر طرز کی مارکنگ۔" },
    outcomes: ["Deep understanding, not memorisation", "Confident with structured & MCQ papers", "Alternative-to-Practical mastery", "A*/A grade preparation"],
    modules: ["Core concepts by syllabus section", "Definitions & key equations", "Structured-question technique", "Alternative to Practical (ATP)", "Topical past papers", "Final mock exams"] },

  { id: "o-level-english", track: "cambridge", level: "O Level / IGCSE", weeks: 36, fee: 50, sessions: "2 private 1:1 sessions / week",
    title: { en: "O Level & IGCSE English Language", ar: "اللغة الإنجليزية — O Level وIGCSE", ur: "O لیول اور IGCSE انگلش لینگویج" },
    summary: {
      en: "English Language (1123 / 0500 / 0510) — directed, narrative and argumentative writing, comprehension and summary skills.",
      ar: "اللغة الإنجليزية (1123 / 0500 / 0510) — الكتابة الموجهة والسردية والجدلية، والفهم القرائي ومهارات التلخيص.",
      ur: "انگلش لینگویج (1123 / 0500 / 0510) — ڈائریکٹڈ، بیانیہ اور دلائل پر مبنی تحریر، فہم اور خلاصہ نویسی۔" },
    outcomes: ["Write top-band essays", "Master summary & comprehension", "Rich vocabulary and accurate grammar", "Weekly marked writing practice"],
    modules: ["Reading for meaning", "Summary writing", "Directed writing", "Narrative & descriptive writing", "Argumentative writing", "Timed papers & feedback"] },

  { id: "o-level-commerce", track: "cambridge", level: "O Level / IGCSE", weeks: 36, fee: 60, sessions: "2 private 1:1 sessions / week, per subject",
    title: { en: "O Level & IGCSE Economics, Business & Accounting", ar: "الاقتصاد والأعمال والمحاسبة — O Level وIGCSE", ur: "O لیول اور IGCSE اکنامکس، بزنس اور اکاؤنٹنگ" },
    summary: {
      en: "Commerce subjects taught with real-world case studies, essay structures that score, and full past-paper practice.",
      ar: "مواد تجارية تُدرَّس بدراسات حالة واقعية، وهياكل مقالات تحقق الدرجات، وتدريب كامل على الامتحانات السابقة.",
      ur: "کامرس مضامین حقیقی کیس اسٹڈیز، زیادہ نمبر دلانے والے مضمون کے ڈھانچے اور مکمل پاسٹ پیپر پریکٹس کے ساتھ۔" },
    outcomes: ["Clear grasp of key theories", "High-scoring essay structure", "Accurate accounting statements", "Data-response confidence"],
    modules: ["Core theory", "Case studies & data response", "Essay technique", "Accounting statements & ratios", "Topical past papers", "Mock exams"] },

  { id: "o-level-computer-science", track: "cambridge", level: "O Level / IGCSE", weeks: 36, fee: 65, sessions: "2 private 1:1 sessions / week",
    title: { en: "O Level & IGCSE Computer Science", ar: "علوم الحاسوب — O Level وIGCSE", ur: "O لیول اور IGCSE کمپیوٹر سائنس" },
    summary: {
      en: "Computer Science (2210 / 0478) — theory, pseudocode and programming in Python, with pre-release and Paper 2 practice.",
      ar: "علوم الحاسوب (2210 / 0478) — النظرية والخوارزميات والبرمجة بلغة بايثون مع التدريب على الورقة الثانية.",
      ur: "کمپیوٹر سائنس (2210 / 0478) — تھیوری، سوڈوکوڈ اور پائتھن پروگرامنگ، پیپر 2 کی خصوصی تیاری کے ساتھ۔" },
    outcomes: ["Strong theory foundations", "Write correct pseudocode", "Program confidently in Python", "Ace Paper 2 problem-solving"],
    modules: ["Data representation", "Hardware, software & networks", "Algorithms & pseudocode", "Python programming", "Databases & logic gates", "Paper 2 practice"] },

  { id: "o-level-national", track: "cambridge", level: "O Level", weeks: 36, fee: 50, sessions: "2 private 1:1 sessions / week, per subject",
    title: { en: "Islamiyat, Pakistan Studies & Urdu (O Level)", ar: "الإسلاميات ودراسات باكستان والأردية (O Level)", ur: "اسلامیات، مطالعہ پاکستان اور اردو (O لیول)" },
    summary: {
      en: "Compulsory O Level subjects taught by a qualified Islamic scholar and language teacher — structured answers that earn full marks.",
      ar: "مواد O Level الإلزامية يدرّسها عالم شرعي ومعلم لغة مؤهل — إجابات منظمة تنال الدرجة الكاملة.",
      ur: "O لیول کے لازمی مضامین، مستند عالمِ دین اور زبان کے استاد سے — منظم جوابات جو پورے نمبر دلائیں۔" },
    outcomes: ["Learn the answer structure examiners reward", "Quranic passages & Hadith with context", "History & geography with strong evaluation", "Polished Urdu composition"],
    modules: ["Islamiyat Paper 1 & 2", "Pakistan Studies History", "Pakistan Studies Geography", "Urdu language & composition", "Answer-writing workshops", "Mock exams"] },

  { id: "a-level-mathematics", track: "cambridge", level: "AS & A Level", weeks: 40, fee: 80, sessions: "2 private 1:1 sessions / week",
    title: { en: "A Level Mathematics & Further Mathematics", ar: "الرياضيات والرياضيات المتقدمة — A Level", ur: "A لیول ریاضی اور فردر میتھس" },
    summary: {
      en: "Mathematics (9709 / 9231) — Pure, Mechanics and Statistics with university-level depth for top grades and admissions.",
      ar: "الرياضيات (9709 / 9231) — البحتة والميكانيكا والإحصاء بعمق جامعي لأعلى الدرجات والقبول الجامعي.",
      ur: "ریاضی (9709 / 9231) — پیور، میکینکس اور اسٹیٹسٹکس، یونیورسٹی سطح کی گہرائی کے ساتھ اعلیٰ گریڈز اور داخلوں کے لیے۔" },
    outcomes: ["Master Pure Mathematics 1 & 3", "Confident in Mechanics & Statistics", "Strong problem-solving for admissions tests", "Predicted-grade support"],
    modules: ["Pure Mathematics 1", "Pure Mathematics 3", "Mechanics", "Probability & Statistics", "Further Mathematics (optional)", "Past papers & mocks"] },

  { id: "a-level-sciences", track: "cambridge", level: "AS & A Level", weeks: 40, fee: 80, sessions: "2 private 1:1 sessions / week, per subject",
    title: { en: "A Level Physics, Chemistry & Biology", ar: "الفيزياء والكيمياء والأحياء — A Level", ur: "A لیول فزکس، کیمسٹری اور بائیولوجی" },
    summary: {
      en: "Advanced science tutoring for medicine, engineering and top-university applicants — theory, practical papers and data analysis.",
      ar: "دروس علوم متقدمة للمتقدمين إلى الطب والهندسة والجامعات المرموقة — النظرية والأوراق العملية وتحليل البيانات.",
      ur: "میڈیسن، انجینئرنگ اور اعلیٰ یونیورسٹیوں کے امیدواروں کے لیے ایڈوانس سائنس ٹیوشن — تھیوری، پریکٹیکل اور ڈیٹا اینالسس۔" },
    outcomes: ["Command of AS & A2 content", "Practical & planning paper skills", "Data analysis & evaluation", "Medicine/engineering pathway guidance"],
    modules: ["AS core topics", "A2 advanced topics", "Practical skills (Paper 3)", "Planning, analysis & evaluation (Paper 5)", "Topical past papers", "Mock exams"] },

  { id: "a-level-commerce", track: "cambridge", level: "AS & A Level", weeks: 40, fee: 75, sessions: "2 private 1:1 sessions / week, per subject",
    title: { en: "A Level Economics, Business & Accounting", ar: "الاقتصاد والأعمال والمحاسبة — A Level", ur: "A لیول اکنامکس، بزنس اور اکاؤنٹنگ" },
    summary: {
      en: "Essay-heavy commerce subjects with evaluation frameworks, case studies and weekly marked essays for A* results.",
      ar: "مواد تجارية تعتمد على المقالات مع أطر التقييم ودراسات الحالة ومقالات مصححة أسبوعيًا لتحقيق A*.",
      ur: "مضمون نویسی پر مبنی کامرس مضامین — ایویلیوایشن فریم ورکس، کیس اسٹڈیز اور A* کے لیے ہفتہ وار چیک شدہ مضامین۔" },
    outcomes: ["Evaluation that reaches top bands", "Confident with case studies", "Accurate financial statements & analysis", "University-ready commercial thinking"],
    modules: ["AS core theory", "A2 advanced theory", "Essay & evaluation technique", "Case studies", "Accounting & finance", "Past papers & mocks"] },

  // ── English & IELTS ─────────────────────────────
  { id: "spoken-english", track: "english", level: "Beginner–Intermediate", weeks: 12, fee: 50, sessions: "3 live classes / week",
    title: { en: "Spoken English Mastery", ar: "إتقان المحادثة بالإنجليزية", ur: "اسپوکن انگلش ماسٹری" },
    summary: {
      en: "Speak English with confidence in daily life, interviews and the workplace through live practice in small groups.",
      ar: "تحدّث الإنجليزية بثقة في الحياة اليومية والمقابلات وبيئة العمل من خلال تدريب مباشر في مجموعات صغيرة.",
      ur: "چھوٹے گروپس میں لائیو پریکٹس کے ذریعے روزمرہ زندگی، انٹرویوز اور دفتر میں اعتماد سے انگریزی بولیں۔" },
    outcomes: ["Hold fluent everyday conversations", "Answer job-interview questions clearly", "Fix common pronunciation errors", "Build 1,500+ active vocabulary"],
    modules: ["Sounds, stress & pronunciation", "Everyday conversations", "Grammar for speaking", "Storytelling & opinions", "Interviews & presentations", "Final speaking assessment"] },

  { id: "ielts-prep", track: "english", level: "Intermediate–Advanced", weeks: 8, fee: 50, sessions: "3 live classes / week + mock tests",
    title: { en: "IELTS Academic & General (Band 7+)", ar: "تحضير IELTS الأكاديمي والعام (درجة 7+)", ur: "IELTS اکیڈمک و جنرل (بینڈ 7+)" },
    summary: {
      en: "Complete preparation for all four IELTS modules with weekly full mock tests and personal feedback on writing and speaking.",
      ar: "تحضير شامل لأقسام IELTS الأربعة مع اختبارات تجريبية أسبوعية وتقييم شخصي للكتابة والمحادثة.",
      ur: "IELTS کے چاروں ماڈیولز کی مکمل تیاری، ہفتہ وار موک ٹیسٹ اور رائٹنگ و اسپیکنگ پر ذاتی فیڈبیک کے ساتھ۔" },
    outcomes: ["Know every question type and strategy", "Write Task 1 & 2 essays at Band 7 level", "Speak fluently in all three speaking parts", "Manage time under exam conditions"],
    modules: ["Exam overview & diagnostic test", "Listening strategies", "Reading strategies", "Writing Task 1", "Writing Task 2", "Speaking Parts 1–3", "Full mock tests & review"] },

  { id: "business-english", track: "english", level: "Intermediate", weeks: 6, fee: 50, sessions: "2 live classes / week",
    title: { en: "Business English & Email Writing", ar: "الإنجليزية للأعمال وكتابة الرسائل", ur: "بزنس انگلش اور ای میل رائٹنگ" },
    summary: {
      en: "Professional English for emails, meetings, client calls and remote work with international teams.",
      ar: "الإنجليزية المهنية للرسائل والاجتماعات ومكالمات العملاء والعمل عن بُعد مع فرق دولية.",
      ur: "ای میلز، میٹنگز، کلائنٹ کالز اور بین الاقوامی ٹیموں کے ساتھ ریموٹ کام کے لیے پروفیشنل انگریزی۔" },
    outcomes: ["Write clear, polite professional emails", "Lead and take part in meetings", "Handle client calls and negotiations", "Write CVs and cover letters"],
    modules: ["Professional tone & vocabulary", "Emails that get replies", "Meetings & video calls", "Negotiation & client handling", "CV, cover letter & LinkedIn"] },

  // ── Quran, Arabic & Islamic ─────────────────────
  { id: "quran-tajweed", track: "islamic", level: "All levels", weeks: 16, fee: 40, sessions: "4 one-to-one classes / week",
    title: { en: "Quran Reading with Tajweed", ar: "تلاوة القرآن بالتجويد", ur: "قرآن ناظرہ مع تجوید" },
    summary: {
      en: "One-to-one Quran classes for children and adults worldwide — from Noorani Qaida to fluent recitation with correct Tajweed.",
      ar: "دروس فردية للأطفال والكبار حول العالم — من القاعدة النورانية إلى التلاوة المتقنة بأحكام التجويد.",
      ur: "دنیا بھر کے بچوں اور بڑوں کے لیے انفرادی کلاسز — نورانی قاعدہ سے لے کر صحیح تجوید کے ساتھ روانی سے تلاوت تک۔" },
    outcomes: ["Correct makharij of every letter", "Apply core Tajweed rules", "Recite fluently from the Mushaf", "Memorise selected short surahs"],
    modules: ["Noorani Qaida", "Makharij & sifaat", "Rules of noon & meem", "Madd & waqf", "Guided recitation", "Hifz of selected surahs"] },

  { id: "arabic-language", track: "islamic", level: "Beginner–Intermediate", weeks: 20, fee: 50, sessions: "3 live classes / week",
    title: { en: "Arabic Language (Quranic & Modern)", ar: "اللغة العربية (القرآنية والمعاصرة)", ur: "عربی زبان (قرآنی و جدید)" },
    summary: {
      en: "Read, understand and speak Arabic — grammar (nahw & sarf) taught through Quranic examples and everyday conversation.",
      ar: "اقرأ وافهم وتحدّث العربية — النحو والصرف من خلال أمثلة قرآنية ومحادثات يومية.",
      ur: "عربی پڑھیں، سمجھیں اور بولیں — نحو و صرف قرآنی مثالوں اور روزمرہ گفتگو کے ذریعے۔" },
    outcomes: ["Understand common Quranic vocabulary", "Build correct Arabic sentences", "Read short texts without translation", "Hold simple Arabic conversations"],
    modules: ["Arabic script & sounds", "Nouns, gender & number", "Verbs & tenses (sarf)", "Sentence structure (nahw)", "Quranic reading practice", "Conversation lab"] },

  { id: "islamic-studies", track: "islamic", level: "All levels", weeks: 12, fee: 50, sessions: "2 live classes / week",
    title: { en: "Islamic Studies for Families Abroad", ar: "الدراسات الإسلامية للأسر في الخارج", ur: "بیرونِ ملک خاندانوں کے لیے اسلامیات" },
    summary: {
      en: "Aqeedah, Fiqh of daily worship, Seerah and Islamic manners — taught in English, Arabic or Urdu for children and adults.",
      ar: "العقيدة وفقه العبادات والسيرة والآداب الإسلامية — بالإنجليزية أو العربية أو الأردية للصغار والكبار.",
      ur: "عقیدہ، روزمرہ عبادات کی فقہ، سیرت اور اسلامی آداب — بچوں اور بڑوں کے لیے انگریزی، عربی یا اردو میں۔" },
    outcomes: ["Understand core beliefs clearly", "Perform wudu, salah and fasting correctly", "Know the life of the Prophet ﷺ", "Practise Islamic manners daily"],
    modules: ["Aqeedah essentials", "Taharah & Salah", "Sawm, Zakah & Hajj", "Seerah of the Prophet ﷺ", "Duas & daily adhkar", "Akhlaq & manners"] },

  // ── Tech & AI ───────────────────────────────────
  { id: "web-development", track: "tech", level: "Beginner", weeks: 16, fee: 70, sessions: "3 live classes / week + projects",
    title: { en: "Full-Stack Web Development", ar: "تطوير الويب المتكامل", ur: "فل اسٹیک ویب ڈیولپمنٹ" },
    summary: {
      en: "Build and deploy real websites and web apps with HTML, CSS, JavaScript, React, Node.js and databases.",
      ar: "ابنِ وانشر مواقع وتطبيقات ويب حقيقية باستخدام HTML وCSS وJavaScript وReact وNode.js وقواعد البيانات.",
      ur: "HTML، CSS، JavaScript، React، Node.js اور ڈیٹا بیس کے ساتھ حقیقی ویب سائٹس اور ویب ایپس بنائیں اور لائیو کریں۔" },
    outcomes: ["Build responsive websites", "Create React front ends", "Write REST APIs with Node.js", "Deploy a portfolio of 4 projects"],
    modules: ["HTML & CSS foundations", "JavaScript essentials", "React", "Node.js & Express APIs", "Databases & authentication", "Deployment & portfolio"] },

  { id: "ai-tools", track: "tech", level: "Beginner", weeks: 6, fee: 50, sessions: "2 live classes / week",
    title: { en: "AI Tools for Work & Productivity", ar: "أدوات الذكاء الاصطناعي للعمل والإنتاجية", ur: "کام اور پروڈکٹیویٹی کے لیے AI ٹولز" },
    summary: {
      en: "Use AI assistants, prompt writing, AI design and video tools, and simple automations to work faster and earn more.",
      ar: "استخدم المساعدات الذكية وكتابة الأوامر وأدوات التصميم والفيديو والأتمتة البسيطة لتعمل أسرع وتكسب أكثر.",
      ur: "AI اسسٹنٹس، پرامپٹ رائٹنگ، AI ڈیزائن و ویڈیو ٹولز اور سادہ آٹومیشن سے تیزی سے کام کریں اور زیادہ کمائیں۔" },
    outcomes: ["Write effective prompts", "Create documents, slides & visuals with AI", "Make short videos with AI tools", "Automate repetitive tasks"],
    modules: ["How AI assistants work", "Prompt writing", "AI for writing & research", "AI for design & video", "No-code automation", "Capstone project"] },

  { id: "python-data", track: "tech", level: "Beginner", weeks: 12, fee: 60, sessions: "3 live classes / week",
    title: { en: "Python & Data Analysis", ar: "بايثون وتحليل البيانات", ur: "پائتھن اور ڈیٹا اینالسس" },
    summary: {
      en: "Learn Python from zero, then clean, analyse and visualise real data — the foundation for data science and AI careers.",
      ar: "تعلّم بايثون من الصفر، ثم نظّف وحلّل وصوّر بيانات حقيقية — أساس مهن علوم البيانات والذكاء الاصطناعي.",
      ur: "صفر سے پائتھن سیکھیں، پھر حقیقی ڈیٹا صاف، تجزیہ اور ویژولائز کریں — ڈیٹا سائنس اور AI کیریئر کی بنیاد۔" },
    outcomes: ["Write Python programs confidently", "Analyse data with pandas", "Build charts and dashboards", "Complete 3 data projects"],
    modules: ["Python basics", "Functions & files", "pandas & data cleaning", "Visualisation", "Intro to machine learning", "Final data project"] },

  // ── Freelancing & Business ──────────────────────
  { id: "freelancing", track: "business", level: "Beginner", weeks: 8, fee: 50, sessions: "2 live classes / week + mentoring",
    title: { en: "Freelancing Success (Upwork & Fiverr)", ar: "النجاح في العمل الحر (Upwork وFiverr)", ur: "فری لانسنگ میں کامیابی (Upwork اور Fiverr)" },
    summary: {
      en: "Choose a skill, build a winning profile, write proposals that get hired, and deliver work to international clients.",
      ar: "اختر مهارة، وابنِ ملفًا قويًا، واكتب عروضًا تجلب العملاء، وقدّم عملك لعملاء دوليين.",
      ur: "ایک اسکل منتخب کریں، بہترین پروفائل بنائیں، ایسی پروپوزلز لکھیں جن پر کام ملے، اور بین الاقوامی کلائنٹس کو کام ڈیلیور کریں۔" },
    outcomes: ["Pick a profitable niche", "Create optimised Upwork & Fiverr profiles", "Write winning proposals", "Get paid safely from abroad"],
    modules: ["Choosing your skill", "Profile & portfolio", "Proposals & pricing", "Client communication", "Delivery & reviews", "Payments & growth"] },

  { id: "digital-marketing", track: "business", level: "Beginner–Intermediate", weeks: 10, fee: 50, sessions: "2 live classes / week",
    title: { en: "Digital & Social Media Marketing", ar: "التسويق الرقمي وعبر وسائل التواصل", ur: "ڈیجیٹل اور سوشل میڈیا مارکیٹنگ" },
    summary: {
      en: "Grow brands with content, SEO, Meta and Google ads, and analytics — with live campaigns for real businesses.",
      ar: "نمِّ العلامات التجارية بالمحتوى وتحسين محركات البحث وإعلانات Meta وGoogle والتحليلات — مع حملات حقيقية.",
      ur: "کونٹینٹ، SEO، Meta اور Google ایڈز اور اینالیٹکس کے ذریعے برانڈز بڑھائیں — حقیقی کاروباروں کی لائیو کمپینز کے ساتھ۔" },
    outcomes: ["Plan a content strategy", "Run Meta & Google ad campaigns", "Improve SEO rankings", "Read analytics and report results"],
    modules: ["Marketing fundamentals", "Content & social media", "SEO", "Meta ads", "Google ads", "Analytics & reporting"] },

  { id: "graphic-design", track: "business", level: "Beginner", weeks: 10, fee: 50, sessions: "2 live classes / week + projects",
    title: { en: "Graphic Design (Canva, Photoshop & Illustrator)", ar: "التصميم الجرافيكي (Canva وPhotoshop وIllustrator)", ur: "گرافک ڈیزائن (Canva، Photoshop اور Illustrator)" },
    summary: {
      en: "Design logos, social posts, packaging and ads that clients pay for — from design principles to a professional portfolio.",
      ar: "صمّم الشعارات ومنشورات التواصل والتغليف والإعلانات التي يدفع العملاء مقابلها — من المبادئ إلى معرض أعمال احترافي.",
      ur: "لوگو، سوشل پوسٹس، پیکجنگ اور اشتہارات ڈیزائن کریں جن کے لیے کلائنٹس پیسے دیتے ہیں — ڈیزائن اصولوں سے پروفیشنل پورٹ فولیو تک۔" },
    outcomes: ["Apply colour, type & layout principles", "Design brand identities", "Create social media & ad creatives", "Build a client-ready portfolio"],
    modules: ["Design principles", "Canva for fast design", "Photoshop essentials", "Illustrator & logos", "Branding & packaging", "Portfolio"] },

  // ── Added: skills, Islamic & languages ─────────
  { id: "excel-power-bi-sql", track: "tech", level: "Beginner–Intermediate", weeks: 8, fee: 50, sessions: "2 live classes / week + projects",
    title: { en: "Excel, Power BI & SQL for Business", ar: "Excel وPower BI وSQL للأعمال", ur: "بزنس کے لیے Excel، Power BI اور SQL" },
    summary: {
      en: "The data skills every employer asks for — advanced Excel, interactive Power BI dashboards and SQL queries on real business data.",
      ar: "مهارات البيانات التي يطلبها كل صاحب عمل — Excel المتقدم ولوحات Power BI التفاعلية واستعلامات SQL على بيانات حقيقية.",
      ur: "وہ ڈیٹا اسکلز جو ہر آجر مانگتا ہے — ایڈوانس Excel، انٹرایکٹو Power BI ڈیش بورڈز اور حقیقی بزنس ڈیٹا پر SQL۔" },
    outcomes: ["Build models with advanced Excel formulas", "Design interactive Power BI dashboards", "Query databases with SQL", "Present data-driven recommendations"],
    modules: ["Excel formulas & lookups", "Pivot tables & charts", "Power Query & data cleaning", "Power BI dashboards", "SQL fundamentals", "Capstone business report"] },

  { id: "kids-coding-robotics", track: "tech", level: "Ages 8–13", weeks: 12, fee: 50, sessions: "2 live small-group classes / week",
    title: { en: "Coding & Robotics for Kids (Ages 8–13)", ar: "البرمجة والروبوتات للأطفال (8–13 سنة)", ur: "بچوں کے لیے کوڈنگ اور روبوٹکس (8 تا 13 سال)" },
    summary: {
      en: "Children build games, animations and virtual robots with Scratch and Python — playful projects that grow logical thinking.",
      ar: "يبني الأطفال ألعابًا ورسومًا متحركة وروبوتات افتراضية باستخدام Scratch وبايثون — مشاريع ممتعة تنمّي التفكير المنطقي.",
      ur: "بچے Scratch اور پائتھن سے گیمز، اینیمیشنز اور ورچوئل روبوٹس بناتے ہیں — دلچسپ پروجیکٹس جو منطقی سوچ بڑھاتے ہیں۔" },
    outcomes: ["Think step by step like a programmer", "Build games and animations in Scratch", "Write first Python programs", "Program virtual robots"],
    modules: ["Scratch basics", "Games & animations", "Logic & loops", "Intro to Python", "Virtual robotics", "Showcase project"] },

  { id: "ai-for-business-owners", track: "business", level: "Executives & owners", weeks: 4, fee: 80, sessions: "1 private session / week",
    title: { en: "AI for Business Owners & Executives", ar: "الذكاء الاصطناعي لأصحاب الأعمال والتنفيذيين", ur: "بزنس اونرز اور ایگزیکٹوز کے لیے AI" },
    summary: {
      en: "A private, practical programme for leaders: where AI saves time and money in your business, and how to adopt it safely.",
      ar: "برنامج خاص وعملي للقادة: أين يوفر الذكاء الاصطناعي الوقت والمال في عملك، وكيف تعتمده بأمان.",
      ur: "قائدین کے لیے پرائیویٹ اور عملی پروگرام: آپ کے کاروبار میں AI کہاں وقت اور پیسہ بچاتا ہے اور اسے محفوظ طریقے سے کیسے اپنائیں۔" },
    outcomes: ["Spot high-value AI opportunities", "Use AI assistants for daily leadership work", "Plan a safe AI roll-out for your team", "Evaluate AI tools and vendors"],
    modules: ["AI landscape for leaders", "AI for writing, research & analysis", "Automating operations", "Risk, privacy & policy", "Your AI roadmap"] },

  { id: "project-management", track: "business", level: "Intermediate", weeks: 8, fee: 50, sessions: "2 live classes / week",
    title: { en: "Project Management Essentials (Agile & PMP basics)", ar: "أساسيات إدارة المشاريع (Agile وأساسيات PMP)", ur: "پروجیکٹ مینجمنٹ کی بنیادیں (Agile اور PMP بیسکس)" },
    summary: {
      en: "Plan, run and deliver projects on time — scope, scheduling, risk, Agile and Scrum, with a foundation for PMP-style certification.",
      ar: "خطط ونفّذ وسلّم المشاريع في وقتها — النطاق والجدولة والمخاطر وAgile وScrum، مع أساس لشهادات مثل PMP.",
      ur: "پروجیکٹس کی منصوبہ بندی، عملدرآمد اور بروقت تکمیل — اسکوپ، شیڈولنگ، رسک، Agile اور Scrum، PMP طرز کی سرٹیفکیشن کی بنیاد کے ساتھ۔" },
    outcomes: ["Define scope and plan schedules", "Manage risk and stakeholders", "Run Agile sprints with Scrum", "Prepare for certification study"],
    modules: ["Project lifecycle", "Scope & planning", "Scheduling & budgeting", "Risk & stakeholders", "Agile & Scrum", "Case study project"] },

  { id: "public-speaking-debate", track: "english", level: "Ages 11–18", weeks: 10, fee: 50, sessions: "2 live small-group classes / week",
    title: { en: "Public Speaking & Debate for Teens", ar: "الخطابة والمناظرة للمراهقين", ur: "نوجوانوں کے لیے پبلک اسپیکنگ اور مباحثہ" },
    summary: {
      en: "Confident speech, structured arguments and stage presence — preparing teens for school debates, MUNs, interviews and leadership.",
      ar: "خطاب واثق وحجج منظمة وحضور مميز — لإعداد المراهقين للمناظرات المدرسية ونماذج الأمم المتحدة والمقابلات والقيادة.",
      ur: "پراعتماد گفتگو، منظم دلائل اور اسٹیج پر موجودگی — نوجوانوں کو اسکول مباحثوں، MUN، انٹرویوز اور قیادت کے لیے تیار کرنا۔" },
    outcomes: ["Speak confidently to any audience", "Build and rebut arguments", "Prepare for MUN and debate competitions", "Excel in admission interviews"],
    modules: ["Voice, body language & confidence", "Structuring a speech", "Argument & evidence", "Rebuttal & cross-examination", "MUN skills", "Final debate showcase"] },

  { id: "hifz-programme", track: "islamic", level: "Ages 7+", weeks: 52, fee: 50, sessions: "5 one-to-one sessions / week",
    title: { en: "Hifz-ul-Quran Programme (One-to-One)", ar: "برنامج تحفيظ القرآن الكريم (فردي)", ur: "حفظِ قرآن پروگرام (انفرادی)" },
    summary: {
      en: "Structured Quran memorisation with daily sabaq, sabqi and manzil revision, Tajweed correction and monthly progress reports to parents.",
      ar: "حفظ منظم للقرآن مع السبق اليومي والسبقي ومراجعة المنزل، وتصحيح التجويد، وتقارير شهرية للوالدين.",
      ur: "روزانہ سبق، سبقی اور منزل کی دہرائی، تجوید کی اصلاح اور والدین کے لیے ماہانہ رپورٹ کے ساتھ منظم حفظِ قرآن۔" },
    outcomes: ["Steady, structured memorisation", "Strong revision so nothing is forgotten", "Recitation with correct Tajweed", "Clear monthly targets for parents"],
    modules: ["Assessment & personal plan", "Daily sabaq (new lesson)", "Sabqi (recent revision)", "Manzil (long-term revision)", "Tajweed correction", "Monthly assessment"] },

  { id: "arabic-for-kids", track: "islamic", level: "Ages 6–12", weeks: 24, fee: 50, sessions: "2 live small-group classes / week",
    title: { en: "Arabic for Kids (Ages 6–12)", ar: "العربية للأطفال (6–12 سنة)", ur: "بچوں کے لیے عربی (6 تا 12 سال)" },
    summary: {
      en: "Fun, story-based Arabic — reading, writing, vocabulary and simple conversation that connects children to the language of the Quran.",
      ar: "عربية ممتعة قائمة على القصص — قراءة وكتابة ومفردات ومحادثة بسيطة تربط الأطفال بلغة القرآن.",
      ur: "کہانیوں پر مبنی دلچسپ عربی — پڑھنا، لکھنا، ذخیرۂ الفاظ اور سادہ گفتگو جو بچوں کو قرآن کی زبان سے جوڑتی ہے۔" },
    outcomes: ["Read and write Arabic letters and words", "Learn 400+ everyday words", "Hold simple conversations", "Recognise common Quranic words"],
    modules: ["Letters & sounds", "Reading words", "Writing practice", "Everyday vocabulary", "Stories & songs", "Simple conversation"] },

  { id: "french-language", track: "languages", level: "A1–B1", weeks: 24, fee: 50, sessions: "2 live classes / week",
    title: { en: "French Language (A1 to B1)", ar: "اللغة الفرنسية (من A1 إلى B1)", ur: "فرانسیسی زبان (A1 سے B1)" },
    summary: {
      en: "From first words to confident conversation — ideal for families planning study, work or travel in France, Canada or Europe.",
      ar: "من الكلمات الأولى إلى المحادثة الواثقة — مثالية للعائلات التي تخطط للدراسة أو العمل أو السفر إلى فرنسا أو كندا أو أوروبا.",
      ur: "پہلے الفاظ سے پراعتماد گفتگو تک — فرانس، کینیڈا یا یورپ میں تعلیم، کام یا سفر کا ارادہ رکھنے والے خاندانوں کے لیے بہترین۔" },
    outcomes: ["Communicate in everyday situations", "Read and write short texts", "Understand spoken French", "Prepare for DELF A1–B1"],
    modules: ["Sounds & greetings", "Daily life vocabulary", "Present, past & future", "Reading & writing", "Listening practice", "DELF-style assessment"] },

  { id: "german-language", track: "languages", level: "A1–B1", weeks: 24, fee: 50, sessions: "2 live classes / week",
    title: { en: "German Language (A1 to B1)", ar: "اللغة الألمانية (من A1 إلى B1)", ur: "جرمن زبان (A1 سے B1)" },
    summary: {
      en: "Structured German for university, work and visa requirements, following the European framework from A1 to B1.",
      ar: "ألمانية منظمة للجامعة والعمل ومتطلبات التأشيرة، وفق الإطار الأوروبي من A1 إلى B1.",
      ur: "یونیورسٹی، ملازمت اور ویزا کی ضروریات کے لیے منظم جرمن زبان، یورپی فریم ورک کے مطابق A1 سے B1 تک۔" },
    outcomes: ["Handle everyday conversations", "Master core German grammar", "Read and write practical texts", "Prepare for Goethe-style A1–B1 exams"],
    modules: ["Pronunciation & basics", "Articles, cases & word order", "Everyday conversations", "Reading & writing", "Listening practice", "Exam-style assessment"] },
];
