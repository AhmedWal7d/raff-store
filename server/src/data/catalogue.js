export const categories = [
  { slug: 'electronics', name: 'إلكترونيات', tagline: 'شواحن وكابلات وملحقات يومية', icon: 'chip', accent: '#5B3DF5', blurb: 'ملحقات مختارة تشتغل مع أغلب الأجهزة، وضمان سنة على كل قطعة.' },
  { slug: 'audio', name: 'صوتيات', tagline: 'سماعات ومكبرات صوت', icon: 'audio', accent: '#2F7DF6', blurb: 'صوت نضيف ومعزول، من سماعات الشارع للمكتب.' },
  { slug: 'wearables', name: 'ساعات ولياقة', tagline: 'ساعات ذكية وأساور', icon: 'watch', accent: '#16A34A', blurb: 'متابعة نومك وخطواتك ونبضك، ببطارية تكفي أسبوع.' },
  { slug: 'lighting', name: 'إضاءة', tagline: 'لمبات وستاندات وأشرطة', icon: 'bulb', accent: '#F59E0B', blurb: 'إضاءة بتغيّر مزاج الأوضة، وبتوفّر كهربا.' },
  { slug: 'kitchen', name: 'مطبخ', tagline: 'أدوات طبخ وتحضير', icon: 'pot', accent: '#E4572E', blurb: 'أدوات تستحمل الحرارة والغسيل، وتفضل معاك سنين.' },
  { slug: 'home', name: 'منزل وديكور', tagline: 'تنظيم ولمسات ديكور', icon: 'home', accent: '#8B5CF6', blurb: 'حلول تنظيم عملية بتخلي البيت أهدى وأوسع.' },
  { slug: 'bags', name: 'حقائب', tagline: 'شنط ظهر وسفر وتنظيم', icon: 'bag', accent: '#0EA5E9', blurb: 'شنط مدروسة من جوه: جيوب صح، وحمل مريح.' },
  { slug: 'fitness', name: 'رياضة', tagline: 'يوجا وأثقال ومكمّلات تدريب', icon: 'dumbbell', accent: '#EF4444', blurb: 'أساسيات التمرين في البيت، بجودة تستحمل الاستخدام اليومي.' },
  { slug: 'beauty', name: 'عناية شخصية', tagline: 'بشرة وشعر وأدوات تجميل', icon: 'sparkle', accent: '#EC4899', blurb: 'روتين بسيط بمكوّنات فعّالة، وأدوات بتفرق فعلاً.' },
  { slug: 'office', name: 'مكتب وقرطاسية', tagline: 'دفاتر وأقلام وتنظيم مكتب', icon: 'pen', accent: '#334155', blurb: 'أدوات مكتب بتخلي الشغل أسرع وأمتع.' },
  { slug: 'kids', name: 'أطفال وألعاب', tagline: 'ألعاب تعليمية ومستلزمات', icon: 'teddy', accent: '#06B6D4', blurb: 'ألعاب آمنة وبسيطة، بتشغل الدماغ أكتر من الشاشة.' },
  { slug: 'pets', name: 'حيوانات أليفة', tagline: 'أكل وألعاب ومستلزمات', icon: 'paw', accent: '#65A30D', blurb: 'كل اللي القطة أو الكلب محتاجه في مكان واحد.' },
];

export const brands = [
  { slug: 'nova', name: 'نوفا' },
  { slug: 'orca', name: 'أوركا' },
  { slug: 'lumi', name: 'لومي' },
  { slug: 'harmony', name: 'هارموني' },
  { slug: 'basik', name: 'بيسك' },
  { slug: 'rihal', name: 'رِحال' },
  { slug: 'kube', name: 'كيوب' },
  { slug: 'terra', name: 'تيرا' },
];

// price/was in EGP; flags: f=featured, n=new arrival, b=bestseller
export const products = [
  { slug: 'nova-gan-65', name: 'شاحن سريع GaN 65 واط', sub: 'منفذين USB-C ومنفذ USB-A في حجم صغير', cat: 'electronics', brand: 'nova', price: 1290, was: 1590, stock: 42, badge: 'الأكثر مبيعًا', b: 1, f: 1, specs: [['القدرة', '65 واط'], ['المنافذ', '2× USB-C + USB-A'], ['التوافق', 'لابتوب وموبايل']] },
  { slug: 'nova-powerbank-20k', name: 'باور بانك 20,000 مللي أمبير', sub: 'شحن سريع 22.5 واط وشاشة نسبة', cat: 'electronics', brand: 'nova', price: 990, stock: 65, b: 1 },
  { slug: 'nova-hub-7in1', name: 'موزّع USB-C سبع منافذ', sub: 'HDMI 4K وقارئ كروت وشاحن 100 واط', cat: 'electronics', brand: 'nova', price: 1450, stock: 28, f: 1 },
  { slug: 'orca-cable-braid', name: 'كابل USB-C مضفّر 2 متر', sub: 'شحن 100 واط ونقل بيانات سريع', cat: 'electronics', brand: 'orca', price: 240, stock: 120 },
  { slug: 'kube-laptop-stand', name: 'ستاند لابتوب ألومنيوم', sub: 'قابل للطي ويرفع الشاشة لمستوى العين', cat: 'electronics', brand: 'kube', price: 690, stock: 34 },
  { slug: 'nova-wireless-pad', name: 'شاحن لاسلكي مغناطيسي 15 واط', sub: 'قاعدة معدنية وقاعدة شحن سريعة', cat: 'electronics', brand: 'nova', price: 780, stock: 0, badge: 'آخر قطعة' },

  { slug: 'orca-buds-air', name: 'سماعات Orca Air لاسلكية', sub: 'عزل ضجيج نشط وبطارية 32 ساعة', cat: 'audio', brand: 'orca', price: 1790, was: 2190, stock: 51, f: 1, b: 1 },
  { slug: 'orca-studio-over', name: 'سماعة Studio أوفر إير', sub: 'درايفرات 40 مم وصوت متوازن', cat: 'audio', brand: 'orca', price: 2650, stock: 17, f: 1 },
  { slug: 'lumi-speaker-mini', name: 'مكبر صوت محمول Mini', sub: 'مقاوم للماء IPX7 وبطارية 12 ساعة', cat: 'audio', brand: 'lumi', price: 1150, stock: 39 },
  { slug: 'lumi-soundbar-60', name: 'ساوند بار 60 واط', sub: 'بلوتوث وأوبتيكال مع ريموت', cat: 'audio', brand: 'lumi', price: 3290, stock: 12 },
  { slug: 'orca-iem-wired', name: 'سماعة سلكية للموسيقى', sub: 'عزل سلبي وكابل مجدول', cat: 'audio', brand: 'orca', price: 420, stock: 88 },
  { slug: 'lumi-desk-speaker', name: 'مكبر مكتبي خشبي', sub: 'صوت دافئ وتصميم يليق بالمكتب', cat: 'audio', brand: 'lumi', price: 1890, stock: 21, n: 1 },

  { slug: 'harmony-watch-fit', name: 'ساعة Harmony Fit', sub: 'شاشة 1.8 بوصة وتتبع 24 رياضة', cat: 'wearables', brand: 'harmony', price: 1590, stock: 44, b: 1 },
  { slug: 'harmony-watch-pro', name: 'ساعة Harmony Pro AMOLED', sub: 'مكالمات بلوتوث وبطارية 10 أيام', cat: 'wearables', brand: 'harmony', price: 2890, was: 3290, stock: 23, f: 1 },
  { slug: 'harmony-band-lite', name: 'سوار رياضي Lite', sub: 'خفيف ومقاوم للماء 5ATM', cat: 'wearables', brand: 'harmony', price: 690, stock: 70 },
  { slug: 'terra-watch-solar', name: 'ساعة Terra Solar', sub: 'شحن شمسي وزجاج ياقوتي', cat: 'wearables', brand: 'terra', price: 3450, stock: 9, n: 1 },
  { slug: 'harmony-strap-silicone', name: 'سوار سيليكون إضافي', sub: 'متوافق مع كل موديلات Harmony', cat: 'wearables', brand: 'harmony', price: 180, stock: 150 },
  { slug: 'terra-strap-leather', name: 'سوار جلد طبيعي', sub: 'خياطة يدوية وإبزيم ستانلس', cat: 'wearables', brand: 'terra', price: 350, stock: 60 },

  { slug: 'lumi-arc-lamp', name: 'ستاند إضاءة قوسي', sub: 'ذراع معدني وضوء قابل للتعديل', cat: 'lighting', brand: 'lumi', price: 2190, stock: 18, f: 1 },
  { slug: 'lumi-smart-bulb', name: 'لمبة ذكية RGB', sub: '16 مليون لون وتطبيق ومساعد صوتي', cat: 'lighting', brand: 'lumi', price: 320, stock: 200, b: 1 },
  { slug: 'lumi-night-mushroom', name: 'لمبة ليلية مشروم', sub: 'إضاءة دافئة وشحن USB-C', cat: 'lighting', brand: 'lumi', price: 260, stock: 95, n: 1 },
  { slug: 'kube-desk-lamp', name: 'لمبة مكتب قابلة للطي', sub: 'ثلاث درجات إضاءة وبطارية داخلية', cat: 'lighting', brand: 'kube', price: 590, stock: 46 },
  { slug: 'lumi-led-strip-5m', name: 'شريط ليد 5 متر', sub: 'لاصق قوي وريموت و24 لون', cat: 'lighting', brand: 'lumi', price: 340, stock: 130 },
  { slug: 'lumi-pendant-rattan', name: 'نجفة خوص معلقة', sub: 'صناعة يدوية وضوء منتشر', cat: 'lighting', brand: 'lumi', price: 890, stock: 14 },

  { slug: 'terra-cast-iron', name: 'طاسة حديد زهر 26 سم', sub: 'مناسبة لكل مصادر الحرارة', cat: 'kitchen', brand: 'terra', price: 980, stock: 26, f: 1 },
  { slug: 'terra-chef-knife', name: 'سكينة شيف 8 بوصة', sub: 'فولاذ دمشقي ومقبض خشبي', cat: 'kitchen', brand: 'terra', price: 640, stock: 40 },
  { slug: 'basik-hand-mixer', name: 'مضرب بيض كهربائي', sub: 'خمس سرعات وملحقات عجين', cat: 'kitchen', brand: 'basik', price: 720, stock: 31 },
  { slug: 'terra-kitchen-scale', name: 'ميزان مطبخ رقمي', sub: 'دقة جرام وتصفير تلقائي', cat: 'kitchen', brand: 'terra', price: 310, stock: 77 },
  { slug: 'basik-storage-set', name: 'طقم حفظ طعام 5 قطع', sub: 'محكم الغلق وآمن للميكروويف', cat: 'kitchen', brand: 'basik', price: 450, stock: 58, b: 1 },
  { slug: 'terra-moka-pot', name: 'كانكة قهوة إيطالي', sub: 'ألومنيوم 6 أكواب', cat: 'kitchen', brand: 'terra', price: 560, stock: 35 },

  { slug: 'basik-rattan-basket', name: 'سلة خوص للتخزين', sub: 'مقاس متوسط بمقابض', cat: 'home', brand: 'basik', price: 380, stock: 64 },
  { slug: 'basik-drawer-organizer', name: 'منظم أدراج 6 خانات', sub: 'قماش متين وقابل للطي', cat: 'home', brand: 'basik', price: 290, stock: 82, b: 1 },
  { slug: 'terra-ceramic-vase', name: 'فازة سيراميك مات', sub: 'ارتفاع 28 سم بلون طبيعي', cat: 'home', brand: 'terra', price: 420, stock: 37, n: 1 },
  { slug: 'basik-wall-shelf', name: 'رف حائط خشبي', sub: '60 سم مع حوامل مخفية', cat: 'home', brand: 'basik', price: 540, stock: 25 },
  { slug: 'terra-cotton-rug', name: 'سجادة قطن 120×180', sub: 'منسوجة يدويًا وقابلة للغسل', cat: 'home', brand: 'terra', price: 1290, was: 1490, stock: 11 },
  { slug: 'basik-velvet-hangers', name: 'طقم علاقات مخمل 20', sub: 'رفيعة ومضادة للانزلاق', cat: 'home', brand: 'basik', price: 210, stock: 140 },

  { slug: 'rihal-city-backpack', name: 'شنطة ظهر City 20 لتر', sub: 'جيب لابتوب 15 بوصة وقماش مقاوم للماء', cat: 'bags', brand: 'rihal', price: 1450, stock: 33, f: 1, b: 1 },
  { slug: 'rihal-laptop-sleeve', name: 'جراب لابتوب 14 بوصة', sub: 'بطانة ناعمة وسحّاب مقوّى', cat: 'bags', brand: 'rihal', price: 390, stock: 61 },
  { slug: 'rihal-canvas-tote', name: 'شنطة كتف كانفاس', sub: 'واسعة مع جيب داخلي', cat: 'bags', brand: 'rihal', price: 520, stock: 47 },
  { slug: 'rihal-travel-duffel', name: 'شنطة سفر Duffel 40 لتر', sub: 'حمالة كتف وحزام تثبيت', cat: 'bags', brand: 'rihal', price: 1690, stock: 15 },
  { slug: 'rihal-waist-bag', name: 'شنطة وسط رياضية', sub: 'مقاومة للماء وخفيفة', cat: 'bags', brand: 'rihal', price: 340, stock: 73 },
  { slug: 'rihal-pouch-set', name: 'طقم جيوب تنظيم 3 قطع', sub: 'أحجام مختلفة للسفر', cat: 'bags', brand: 'rihal', price: 260, stock: 90, n: 1 },

  { slug: 'kube-yoga-mat', name: 'مشاية يوجا 6 مم', sub: 'سطح مضاد للانزلاق وحزام حمل', cat: 'fitness', brand: 'kube', price: 480, stock: 52, b: 1 },
  { slug: 'kube-dumbbell-set', name: 'طقم دمبل 2×5 كجم', sub: 'مغطى بالمطاط ومقبض مانع للانزلاق', cat: 'fitness', brand: 'kube', price: 1250, stock: 20 },
  { slug: 'kube-resistance-bands', name: 'أحزمة مقاومة 5 مستويات', sub: 'مع حقيبة وحلقة تمرين', cat: 'fitness', brand: 'kube', price: 290, stock: 110 },
  { slug: 'kube-jump-rope', name: 'حبل نط ذكي', sub: 'عدّاد رقمي ومقابض مبطنة', cat: 'fitness', brand: 'kube', price: 230, stock: 84 },
  { slug: 'kube-steel-bottle', name: 'زجاجة ستانلس 1 لتر', sub: 'عزل 12 ساعة ومقبض حمل', cat: 'fitness', brand: 'kube', price: 350, stock: 96 },
  { slug: 'kube-foam-roller', name: 'أسطوانة تدليك', sub: 'كثافة متوسطة لاستشفاء العضلات', cat: 'fitness', brand: 'kube', price: 410, stock: 44 },

  { slug: 'harmony-vitc-serum', name: 'سيروم فيتامين سي', sub: 'تركيز 15% مع حمض الهيالورونيك', cat: 'beauty', brand: 'harmony', price: 430, stock: 68, b: 1 },
  { slug: 'harmony-gel-cleanser', name: 'غسول وجه جل', sub: 'لطيف على البشرة الدهنية', cat: 'beauty', brand: 'harmony', price: 260, stock: 92 },
  { slug: 'harmony-hair-dryer', name: 'سيشوار أيوني', sub: 'قوة 1800 واط وثلاث درجات حرارة', cat: 'beauty', brand: 'harmony', price: 1590, stock: 22, f: 1 },
  { slug: 'harmony-brush-set', name: 'طقم فرش مكياج 8 قطع', sub: 'شعيرات صناعية مع حافظة', cat: 'beauty', brand: 'harmony', price: 380, stock: 57 },
  { slug: 'harmony-clay-mask', name: 'ماسك طين مغربي', sub: 'تنظيف عميق للبشرة الدهنية', cat: 'beauty', brand: 'harmony', price: 190, stock: 105 },
  { slug: 'harmony-trimmer', name: 'ماكينة تشذيب لاسلكية', sub: 'شفرات ستانلس وبطارية 90 دقيقة', cat: 'beauty', brand: 'harmony', price: 890, stock: 30, n: 1 },

  { slug: 'kube-a5-notebook', name: 'دفتر A5 مقوّى', sub: 'ورق 100 جرام و192 صفحة', cat: 'office', brand: 'kube', price: 180, stock: 160 },
  { slug: 'kube-gel-pens', name: 'طقم أقلام جل 5', sub: 'حبر سريع الجفاف وألوان أساسية', cat: 'office', brand: 'kube', price: 120, stock: 220, b: 1 },
  { slug: 'kube-weekly-planner', name: 'بلانر أسبوعي 2027', sub: 'أهداف شهرية وصفحات ملاحظات', cat: 'office', brand: 'kube', price: 240, stock: 74, n: 1 },
  { slug: 'kube-desk-mat', name: 'مفرش مكتب جلد', sub: '90×40 سم وقاعدة مانعة للانزلاق', cat: 'office', brand: 'kube', price: 390, stock: 43 },
  { slug: 'kube-whiteboard', name: 'سبورة مغناطيسية 60×45', sub: 'مع حامل وقلم وممحاة', cat: 'office', brand: 'kube', price: 520, stock: 26 },
  { slug: 'kube-file-organizer', name: 'منظم ملفات 5 أدراج', sub: 'معدن مطلي وأدراج سحب', cat: 'office', brand: 'kube', price: 460, stock: 19 },

  { slug: 'terra-blocks-100', name: 'مكعبات بناء 100 قطعة', sub: 'بلاستيك آمن وحواف مستديرة', cat: 'kids', brand: 'terra', price: 640, stock: 48, b: 1 },
  { slug: 'terra-wood-puzzle', name: 'بازل خشبي حيوانات', sub: 'قطع كبيرة مناسبة من 3 سنين', cat: 'kids', brand: 'terra', price: 280, stock: 66 },
  { slug: 'terra-story-set', name: 'طقم قصص مصورة 4 كتب', sub: 'ورق مقوّى ورسومات ملوّنة', cat: 'kids', brand: 'terra', price: 350, stock: 55 },
  { slug: 'terra-star-light', name: 'أباجورة نجوم للأطفال', sub: 'إضاءة خافتة وبطارية قابلة للشحن', cat: 'kids', brand: 'terra', price: 310, stock: 41, n: 1 },
  { slug: 'terra-lunch-box', name: 'لانش بوكس أطفال', sub: 'خانات منفصلة ومقاوم للتسريب', cat: 'kids', brand: 'terra', price: 260, stock: 87 },
  { slug: 'terra-art-kit', name: 'حقيبة رسم كاملة', sub: 'ألوان وأقلام ودفتر رسم', cat: 'kids', brand: 'terra', price: 420, stock: 38 },

  { slug: 'terra-cat-tree', name: 'شجرة قطط 3 أدوار', sub: 'مخمل ناعم وخشب ثقيل', cat: 'pets', brand: 'terra', price: 1450, stock: 13, f: 1 },
  { slug: 'terra-pet-bowl', name: 'وعاء أكل ستانلس', sub: 'قاعدة مانعة للانزلاق', cat: 'pets', brand: 'terra', price: 190, stock: 120 },
  { slug: 'terra-pet-ball', name: 'لعبة كرة تفاعلية', sub: 'تتحرك وتشحن USB', cat: 'pets', brand: 'terra', price: 150, stock: 98 },
  { slug: 'terra-litter-mat', name: 'حصيرة مقاومة للرمل', sub: 'شبكة مزدوجة سهلة التنظيف', cat: 'pets', brand: 'terra', price: 230, stock: 72 },
  { slug: 'terra-pet-carrier', name: 'شنطة سفر للحيوانات', sub: 'تهوية جانبية وحزام كتف', cat: 'pets', brand: 'terra', price: 690, stock: 29 },
  { slug: 'terra-dog-leash', name: 'سلسلة كلاب قابلة للسحب', sub: '5 متر مع فرامل', cat: 'pets', brand: 'terra', price: 320, stock: 63 },
];

export const reviewAuthors = ['محمود س.', 'نورهان ع.', 'كريم ف.', 'سلمى ح.', 'أحمد ط.', 'دعاء م.', 'يوسف ر.', 'مي أ.', 'حسام ب.', 'إيمان ص.'];

export const reviewBodies = [
  'وصل بسرعة والتغليف كان ممتاز، والجودة أحسن من المتوقع بالسعر ده.',
  'استخدمته أسبوع كامل ومفيش أي مشكلة. هطلب تاني.',
  'حلو جدًا بس كنت أتمنى اللون يكون أغمق شوية.',
  'المنتج مطابق للوصف بالظبط، والتعامل كان محترم.',
  'جودة تستاهل، والتوصيل كان أسرع من الميعاد.',
  'سعر ممتاز مقابل اللي بتاخده. أنصح بيه.',
];
