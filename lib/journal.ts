export type JournalPost = {
  slug: string;
  title: string;
  category: string;
  image: string;
  imageAlt: string;
  description: string;
  keywords: string[];
  publishedAt: string;
  introduction: string;
  sections: {
    heading: string;
    paragraphs: string[];
    tips?: string[];
  }[];
  faqs: { question: string; answer: string }[];
};

export const journalPosts: JournalPost[] = [
  {
    slug: "simple-skincare-routine-for-healthy-glowing-skin",
    title: "A Simple Skincare Routine for Healthy, Glowing Skin",
    category: "Skincare guide",
    image: "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Skincare products arranged for a simple daily skincare routine",
    description: "Build a simple morning and evening skincare routine with cleanser, moisturiser and sunscreen, plus practical tips for choosing products in Kenya.",
    keywords: [
      "simple skincare routine",
      "skincare routine Kenya",
      "daily skincare routine for glowing skin",
      "how to layer skincare products",
      "sunscreen for everyday use",
      "GlamifyBeauty skincare guide"
    ],
    publishedAt: "2026-12-17",
    introduction: "A consistent skincare routine does not need a crowded shelf or complicated steps. The most useful place to start is a gentle cleanser, a moisturiser that suits your skin and daily sun protection. This simple skincare routine guide explains how to build morning and evening habits, introduce new products carefully and choose beauty essentials for everyday life in Kenya.",
    sections: [
      {
        heading: "Start with the three skincare essentials",
        paragraphs: [
          "A gentle cleanser helps lift away sweat, excess oil, sunscreen and everyday dirt without leaving your face feeling tight. Choose a formula that feels comfortable after rinsing; a squeaky-clean or stinging feeling is a reason to simplify, not scrub harder.",
          "Moisturiser helps support the skin barrier and reduce that dry, uncomfortable feeling. Oily skin can still benefit from moisturising, so look for a light lotion or gel if rich creams feel heavy. If your skin is dry, a creamier texture may feel more comfortable.",
          "Sunscreen is the final step of a daytime skincare routine. Choose broad-spectrum SPF 30 or higher, apply it evenly to exposed skin and follow the product label for how much and how often to reapply. Sun protection matters on cloudy days and during ordinary errands, not only at the beach."
        ],
        tips: [
          "Morning: cleanse or rinse, moisturise, then apply sunscreen.",
          "Evening: cleanse to remove the day, then moisturise.",
          "Let each layer settle before applying the next product."
        ]
      },
      {
        heading: "How to choose skincare for your skin type",
        paragraphs: [
          "Pay attention to how your skin feels through the day. Skin that often feels tight may prefer richer moisturising products, while skin that becomes shiny quickly may feel better with lighter, non-greasy textures. Combination skin can use different amounts of moisturiser on different areas.",
          "If you are choosing products for sensitive-feeling skin, keep the ingredient list and routine simple. Fragrance-free products can be a helpful option for some people, but no single ingredient works for everyone. Try a new product on a small area first and stop if you notice persistent irritation."
        ]
      },
      {
        heading: "Introduce active ingredients slowly",
        paragraphs: [
          "Exfoliating acids, retinoids and other targeted ingredients can make a routine feel more advanced, but adding several at once makes it difficult to tell what your skin tolerates. Begin with one new product, follow its directions and give your routine time before making another change.",
          "Avoid using more product or applying it more often than its label recommends. If you have a skin condition, are pregnant or breastfeeding, or are unsure whether an ingredient is suitable for you, ask a qualified healthcare professional for advice."
        ]
      },
      {
        heading: "Skincare habits that make a routine easier to keep",
        paragraphs: [
          "Consistency is more helpful than owning many products. Keep your cleanser and moisturiser where you naturally get ready, and place sunscreen near the door or with your morning essentials. Clean makeup tools regularly and avoid sharing products that touch the face.",
          "Give a new routine a little time and notice comfort, dryness or irritation rather than expecting an overnight transformation. If a product causes a concerning reaction, discontinue use and seek professional advice when needed."
        ],
        tips: [
          "Check the packaging and storage guidance for each product.",
          "Use clean hands when applying face products.",
          "Choose products you enjoy using, so your skincare steps fit real life."
        ]
      }
    ],
    faqs: [
      {
        question: "What is a good basic skincare routine for beginners?",
        answer: "Start with a gentle cleanser, a suitable moisturiser and broad-spectrum SPF 30 or higher during the day. In the evening, cleanse and moisturise. Add targeted products only after these basics feel comfortable."
      },
      {
        question: "Should I moisturise if I have oily skin?",
        answer: "Many people with oily skin still prefer a moisturiser. Try a lighter lotion or gel texture and adjust the amount to what feels comfortable."
      },
      {
        question: "How often should I use sunscreen?",
        answer: "Apply sunscreen as the product label directs before sun exposure, and reapply as directed, especially after swimming, sweating or towel drying."
      }
    ]
  },
  {
    slug: "modern-guide-to-statement-makeup-that-feels-like-you",
    title: "A Modern Guide to Statement Makeup That Still Feels Like You",
    category: "Makeup inspiration",
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Colourful makeup products for creating a modern statement look",
    description: "Learn how to create a polished statement makeup look with balanced colour, comfortable base makeup and simple techniques for day or evening.",
    keywords: [
      "statement makeup look",
      "makeup tips for beginners",
      "how to create a polished makeup look",
      "makeup inspiration Kenya",
      "everyday makeup routine",
      "GlamifyBeauty makeup guide"
    ],
    publishedAt: "2026-12-17",
    introduction: "Statement makeup is less about following every trend and more about choosing one detail that makes your look feel intentional. A bold lip, softly defined eyes or a wash of colour can all become the focus. Use this makeup guide to create a balanced look that feels comfortable, works for your plans and still looks like you.",
    sections: [
      {
        heading: "Choose one feature to make the focus",
        paragraphs: [
          "Begin by deciding what you want people to notice: a vivid lip colour, a softly smoky eye or a fresh, luminous complexion. Keeping one feature in the foreground gives the look direction without requiring a full face of heavy makeup.",
          "For a bold lip, pair the colour with softly defined eyes and a comfortable complexion. For stronger eye makeup, keep the lip understated if that feels more balanced to you. These are starting points, not rules; your own preference is the best guide."
        ]
      },
      {
        heading: "Create a comfortable makeup base",
        paragraphs: [
          "Start with clean, moisturised skin and allow skincare to settle before applying complexion products. If you wear primer, use it where it helps your makeup feel smoother or last longer. Apply foundation or skin tint in thin layers, adding coverage only where you want it.",
          "Choose a shade in natural daylight when possible and check how it blends along the jawline. Concealer can be placed precisely rather than applied everywhere. A light touch often keeps base makeup looking more like skin, especially in warm weather."
        ],
        tips: [
          "Use small amounts first; you can always build coverage.",
          "Blend around the hairline and jaw for a seamless finish.",
          "Set only the areas where you want to reduce shine or improve wear."
        ]
      },
      {
        heading: "Add colour with a simple, repeatable technique",
        paragraphs: [
          "For eyeshadow, place a neutral transition shade first if you like, then build your chosen colour gradually. Blend the edges with a clean brush and keep the strongest pigment close to the lash line or outer corner. A single shimmer shade can add definition without a complicated multi-colour look.",
          "For eyeliner, short strokes close to the lashes are easier to control than drawing one long line. Mascara can bring the look together; let each coat dry as directed and avoid pumping the wand, which can introduce air into the tube."
        ]
      },
      {
        heading: "Make your look last from day to evening",
        paragraphs: [
          "A long-wear look starts with thin, well-blended layers rather than applying a heavy amount all at once. Blotting paper or a clean tissue can reduce shine without adding more product. For lips, apply colour evenly and carry the product for touch-ups after eating or drinking.",
          "Remove makeup gently at the end of the day and clean reusable brushes regularly. Replace products according to their packaging guidance, especially items used near the eyes, and do not share eye or lip products."
        ]
      },
      {
        heading: "Make makeup personal, not complicated",
        paragraphs: [
          "A useful makeup collection is built around the looks you actually wear. Choose shades and formulas that fit your comfort, skin tone and daily routine instead of buying every viral product. Practise a favourite look once or twice before an event so you can enjoy getting ready without rushing.",
          "There is no single correct way to wear makeup. Treat techniques as options, experiment at your own pace and keep the details that make you feel confident."
        ]
      }
    ],
    faqs: [
      {
        question: "How do I make a statement makeup look feel balanced?",
        answer: "Choose one feature as the main focus, such as a bold lip or defined eyes, and keep the other elements softer if you prefer a more balanced result."
      },
      {
        question: "How can I stop foundation from looking heavy?",
        answer: "Apply a small amount in thin layers, blend well and add extra coverage only where you want it. Let skincare settle before applying complexion makeup."
      },
      {
        question: "What makeup should a beginner start with?",
        answer: "A comfortable base product, a product for brows, mascara, a versatile lip colour and one easy-to-blend eye or cheek shade can create many simple looks."
      }
    ]
  },
  {
    slug: "everyday-haircare-routine-for-healthy-looking-hair",
    title: "Everyday Haircare Rituals for Healthy-Looking Hair",
    category: "Haircare ritual",
    image: "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Everyday haircare products and tools for a simple hair routine",
    description: "Build a practical haircare routine with gentle washing, conditioning, careful detangling and heat protection for healthy-looking hair.",
    keywords: [
      "everyday haircare routine",
      "haircare tips for healthy-looking hair",
      "how to reduce hair breakage",
      "haircare routine Kenya",
      "how to detangle hair gently",
      "GlamifyBeauty haircare guide"
    ],
    publishedAt: "2026-12-17",
    introduction: "Healthy-looking hair often comes from everyday habits rather than a complicated product shelf. Gentle cleansing, conditioning, careful detangling and thoughtful heat styling can make a routine easier to maintain. This practical haircare guide covers the basics and explains how to adapt them to your hair texture, style and schedule.",
    sections: [
      {
        heading: "Build your wash routine around your hair and scalp",
        paragraphs: [
          "There is no single correct wash-day schedule for everyone. How often you cleanse can depend on your scalp, activity level, hairstyle and personal preference. Focus shampoo on the scalp, massage gently with fingertips and let the rinse carry suds through the lengths rather than scrubbing the ends.",
          "Conditioner helps hair feel smoother and easier to manage. Apply it mainly to the lengths and ends if that suits your hair, then rinse according to the product directions. A leave-in conditioner may help with detangling, but start with a small amount to avoid weighing hair down."
        ]
      },
      {
        heading: "Detangle gently to help minimise breakage",
        paragraphs: [
          "Hair is easier to snag when you rush through tangles. Work in manageable sections and begin at the ends, gradually moving toward the roots. Use your fingers or a suitable wide-tooth comb, and add conditioner or a detangling product if your routine calls for it.",
          "Different textures and styles respond to different tools and methods. If a technique pulls or causes discomfort, pause and try a gentler approach. Protective styles should feel comfortable and should not create persistent tension at the hairline."
        ],
        tips: [
          "Blot excess water with a soft towel or T-shirt instead of rough rubbing.",
          "Detangle patiently from ends toward roots.",
          "Use a comb or brush that suits your hair length and texture."
        ]
      },
      {
        heading: "Use heat styling thoughtfully",
        paragraphs: [
          "Frequent high heat can leave hair feeling dry or brittle. When using a blow-dryer, straightener or curling tool, follow its safety instructions, avoid using it on wet hair unless it is designed for that purpose and choose the lowest effective heat setting.",
          "A heat-protectant product can be part of a heat-styling routine when used as directed, but it does not make unlimited heat styling risk-free. Give hair breaks from heat where practical and explore no-heat styles for everyday wear."
        ]
      },
      {
        heading: "Choose products for your real routine",
        paragraphs: [
          "Start with a shampoo and conditioner that leave your scalp and hair feeling comfortable. Add one supporting product at a time, such as a leave-in conditioner, styling cream or hair oil, and follow the label for how much to use. If your hair feels coated or limp, simplify and reassess the amount or frequency.",
          "Protect hair from unnecessary friction where possible: use gentle hair ties, avoid repeatedly brushing dry curls if that disrupts your preferred style, and consider a smooth pillowcase or a loose protective style at night if it suits you."
        ]
      },
      {
        heading: "Keep haircare consistent and comfortable",
        paragraphs: [
          "A sustainable haircare routine is one you can repeat. Make wash day fit your schedule, keep tools clean and check product storage and expiry information. Notice how your hair and scalp respond over time instead of changing several products at once.",
          "Persistent scalp discomfort, unusual shedding or a sudden change in hair condition may need individual assessment. A qualified healthcare professional or dermatologist can help identify causes that cosmetic products alone may not address."
        ]
      }
    ],
    faqs: [
      {
        question: "How often should I wash my hair?",
        answer: "It depends on your scalp, hair texture, activity and styling routine. Choose a schedule that keeps your scalp comfortable and follow the directions on your products."
      },
      {
        question: "How can I detangle hair with less breakage?",
        answer: "Work in small sections, start at the ends and move gently toward the roots. Use a tool and detangling product that suit your hair, and avoid forcing knots."
      },
      {
        question: "Does heat protectant prevent all heat damage?",
        answer: "No product can make heat styling risk-free. Use tools as directed, choose the lowest effective setting and limit heat when you can."
      }
    ]
  }
];

export function getJournalPost(slug: string) {
  return journalPosts.find((post) => post.slug === slug);
}
