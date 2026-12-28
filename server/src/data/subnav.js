// Sub-navigation for the category bar. Each rule matches a product by keywords in
// its name/subtitle, so the counts in the dropdown are real product counts and the
// sub-category links filter the same way.
export const SUBNAV = {
  electronics: [
    { slug: 'chargers', name: 'شواحن وباور بانك', match: ['شاحن', 'باور بانك'] },
    { slug: 'cables', name: 'كابلات ومحولات', match: ['كابل', 'محول', 'موزّع', 'موزع'] },
    { slug: 'stands', name: 'ستاندات وتنظيم', match: ['ستاند', 'حامل', 'منظم'] },
  ],
  audio: [
    { slug: 'accessories', name: 'ملحقات الصوت', match: ['ستاند', 'dac', 'محول'] },
    { slug: 'headphones', name: 'سماعات وإيربودز', match: ['سماعة', 'سماعات', 'أذن'] },
    { slug: 'speakers', name: 'مكبرات وساوند بار', match: ['مكبر', 'ساوند بار'] },
  ],
  wearables: [
    { slug: 'straps', name: 'أساور', match: ['سوار'] },
    { slug: 'accessories', name: 'ملحقات الساعة', match: ['واقي', 'شاحن'] },
    { slug: 'watches', name: 'ساعات ذكية', match: ['ساعة'] },
  ],
  lighting: [
    { slug: 'strips', name: 'شرايط وكشافات', match: ['شريط', 'سلسلة إضاءة', 'كشاف', 'إضاءة تحت'] },
    { slug: 'bulbs', name: 'لمبات', match: ['لمبة', 'لمبات'] },
    { slug: 'lamps', name: 'ستاندات وأباجورات', match: ['ستاند', 'أباجورة', 'نجفة'] },
  ],
  kitchen: [
    { slug: 'appliances', name: 'أجهزة المطبخ', match: ['ميزان', 'مضرب', 'خلاط'] },
    { slug: 'tools', name: 'أدوات وأواني', match: ['طاسة', 'سكينة', 'مبشرة', 'صينية', 'ملاعق', 'كانكة', 'أكواب'] },
    { slug: 'storage', name: 'تنظيم وتخزين', match: ['حفظ طعام', 'منظم', 'علب'] },
  ],
  home: [
    { slug: 'textiles', name: 'مفارش وسجاد', match: ['سجادة', 'مفارش', 'ستارة'] },
    { slug: 'decor', name: 'ديكور', match: ['فازة', 'مرآة', 'رف حائط', 'نجفة'] },
    { slug: 'storage', name: 'تنظيم', match: ['منظم', 'سلة', 'شماعات', 'علاقات'] },
  ],
  bags: [
    { slug: 'backpacks', name: 'شنط ظهر وسفر', match: ['ظهر', 'سفر', 'duffel', 'وسط', 'مدرسية'] },
    { slug: 'handbags', name: 'شنط يد ومحافظ', match: ['شنطة يد', 'محفظة', 'كتف'] },
    { slug: 'organizers', name: 'تنظيم وحماية', match: ['تنظيم', 'جراب', 'كاميرا', 'حزام'] },
  ],
  fitness: [
    { slug: 'yoga', name: 'يوجا واستشفاء', match: ['يوجا', 'أسطوانة', 'سجادة تمرين'] },
    { slug: 'strength', name: 'أثقال ومقاومة', match: ['دمبل', 'أثقال', 'مقاومة', 'حزام رفع', 'ملاكمة', 'حبل نط'] },
    { slug: 'essentials', name: 'مستلزمات التمرين', match: ['زجاجة', 'توقيت'] },
  ],
  beauty: [
    { slug: 'skin', name: 'العناية بالبشرة', match: ['سيروم', 'غسول', 'كريم', 'واقي شمس', 'ماسك'] },
    { slug: 'hair', name: 'العناية بالشعر', match: ['شعر', 'سيشوار'] },
    { slug: 'tools', name: 'أدوات ومكياج', match: ['مكياج', 'أظافر', 'تشذيب', 'فرش'] },
  ],
  office: [
    { slug: 'notebooks', name: 'دفاتر وأقلام', match: ['دفتر', 'أقلام', 'ملاحظات', 'بلانر'] },
    { slug: 'desk', name: 'تنظيم المكتب', match: ['منظم', 'ملف', 'مفرش', 'حامل', 'حاسبة', 'حبر'] },
    { slug: 'boards', name: 'سبورات', match: ['سبورة'] },
  ],
  kids: [
    { slug: 'games', name: 'ألعاب تعليمية', match: ['مكعبات', 'بازل', 'تركيب', 'صلصال', 'لعبة'] },
    { slug: 'books', name: 'كتب وقصص', match: ['قصص', 'كتاب'] },
    { slug: 'school', name: 'مدرسة', match: ['حقيبة', 'لانش بوكس', 'أباجورة'] },
  ],
  pets: [
    { slug: 'food', name: 'أكل وأوعية', match: ['طعام', 'وعاء'] },
    { slug: 'cats', name: 'قطط', match: ['قطط', 'قطة', 'سرير'] },
    { slug: 'dogs', name: 'كلاب', match: ['كلاب', 'طوق', 'سلسلة', 'فرشاة'] },
    { slug: 'travel', name: 'سفر وحمل', match: ['سفر', 'حمل', 'حصيرة'] },
  ],
};

export const MORE_SUB = { slug: 'more', name: 'متنوّع' };

export const OFFERS_SUBS = [
  { slug: 'all', name: 'كل العروض', href: '/shop?onSale=true' },
  { slug: 'biggest', name: 'أكبر خصم', href: '/shop?onSale=true&sort=discount' },
  { slug: 'cheapest', name: 'الأرخص أولًا', href: '/shop?sort=price_asc' },
  { slug: 'top', name: 'الأعلى تقييمًا', href: '/shop?sort=rating' },
];

export const BRIDE_SUBS = [
  { slug: 'kitchen', name: 'أدوات المطبخ', category: 'kitchen' },
  { slug: 'home', name: 'أدوات المنزل', category: 'home' },
  { slug: 'lighting', name: 'إضاءة الجهاز', category: 'lighting' },
];

export function classify(categorySlug, text) {
  const rules = SUBNAV[categorySlug];
  if (!rules) return null;
  const hay = String(text || '').toLowerCase();
  for (const rule of rules) {
    if (rule.match.some((keyword) => hay.includes(keyword.toLowerCase()))) return rule;
  }
  return null;
}

export function rulesFor(categorySlug, subSlug) {
  const rules = SUBNAV[categorySlug] || [];
  return rules.find((rule) => rule.slug === subSlug) || null;
}
