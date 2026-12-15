/*
  Forge Apps — site settings and the list of apps.
  Edit this with the admin panel (/admin/) or by hand.
  The first 4 apps show on the home page. stage: idea | build | test | live.
*/
window.FORGE = {
  "email": "support@forgeapps.in",
  "youtube": "https://www.youtube.com/@ForgeApps-sk",
  "instagram": "https://www.instagram.com/forgeapps.in/",
  "facebook": "https://www.facebook.com/profile.php?id=61595949729625",
  "formKey": "00da2d2a-9e79-4964-aa47-da2aa6d50dac",
  "analytics": {
    "umami": "a6ca8a38-2ac8-48b6-9664-91036187779d",
    "cloudflare": ""
  },
  "updates": [
    {
      "date": "Dec 2026",
      "app": "sixty4",
      "title": "Sixty4 is in closed testing",
      "text": "One search across 61 Indian diecast stores, price drops, price history and chase alerts. Want to try it first? Ask to join the tester list.",
      "cat": "beta"
    },
    {
      "date": "Dec 2026",
      "app": "sixty4",
      "title": "Barcode scan and home-screen widgets",
      "text": "Scan the barcode on a car's card to see its prices at once, and add a widget to your home screen for your chase list or today's drops.",
      "cat": "feature"
    },
    {
      "date": "Dec 2026",
      "app": "sixty4",
      "title": "Price drops and your chase list",
      "text": "See the biggest drops today, this week or this month, and chase the cars you want with a target price.",
      "cat": "feature"
    },
    {
      "date": "Nov 2026",
      "app": "wealthon",
      "text": "Safe-to-spend, a due-date radar and an EMI payoff plan, all on your phone. Free to use; Pro is one payment.",
      "title": "WealthOn is live on Google Play",
      "cat": "release"
    },
    {
      "date": "Aug 2026",
      "app": "renewly",
      "text": "Family documents with renewal reminders: scan a document and the expiry date is read for you.",
      "title": "Work started on Renewly"
    },
    {
      "date": "Nov 2026",
      "app": "",
      "text": "A fresh design, every app in one place, and early access for testers.",
      "title": "The new forgeapps.in is live",
      "cat": "studio"
    },
    {
      "date": "Nov 2026",
      "app": "sixty4",
      "title": "The same car, matched across stores",
      "text": "Sixty4 now collects prices and stock from Indian diecast stores and matches each car by its code, so one car shows every store and the cheapest first.",
      "cat": "feature"
    },
    {
      "date": "Nov 2026",
      "app": "sixty4",
      "title": "Work started on Sixty4",
      "text": "A diecast price comparison for India: search once instead of checking store after store.",
      "cat": "studio"
    },
    {
      "date": "Oct 2026",
      "app": "wealthon",
      "text": "The first testers could try it on Google Play before launch.",
      "title": "WealthOn enters closed testing",
      "cat": "beta"
    },
    {
      "date": "Oct 2026",
      "app": "noctyl",
      "text": "Icons and widgets first, a full launcher later.",
      "title": "Work started on Noctyl"
    }
  ],
  "apps": [
    {
      "slug": "sixty4",
      "name": "Sixty4",
      "kind": "Diecast prices",
      "tagline": "Hunt smarter. Pay less.",
      "points": [
        "One search, 61 stores",
        "Price drops and history",
        "Chase alerts"
      ],
      "platform": "Android",
      "stage": "test",
      "stageNote": "Closed testing",
      "icon": "sixty4/icon.png",
      "playUrl": "",
      "screens": [
        {
          "src": "sixty4/screens/1.jpg",
          "caption": "Every store. One search."
        },
        {
          "src": "sixty4/screens/2.jpg",
          "caption": "Today's deals across every store"
        },
        {
          "src": "sixty4/screens/3.jpg",
          "caption": "Price drops: today, this week, this month"
        },
        {
          "src": "sixty4/screens/4.jpg",
          "caption": "Chase a car and set your target price"
        },
        {
          "src": "sixty4/screens/5.jpg",
          "caption": "One car, every store, cheapest first"
        },
        {
          "src": "sixty4/screens/6.jpg",
          "caption": "Price history for each car"
        },
        {
          "src": "sixty4/screens/7.jpg",
          "caption": "Scan the barcode on the card"
        },
        {
          "src": "sixty4/screens/8.jpg",
          "caption": "Home-screen widgets for your chase list"
        }
      ],
      "about": [
        "Sixty4 compares diecast car prices across Indian online stores, so you stop checking shop after shop. Search once and see where a car is cheapest right now.",
        "One search, every store: search a car, a series or a code, or scan the barcode on its card. Sixty4 checks 61 Indian stores and shows each car with every store's price, cheapest first.",
        "Price drops and history: see the biggest drops of today, this week or this month, and open any car to see its price history, so you know whether a deal is really a deal.",
        "Chase the cars you want: set the price you want to pay, and Sixty4 sends a notification when it hits your target. A home-screen widget keeps your chase list in view.",
        "Private and simple: no account, no sign-in and no ads. Your chase list, garage and settings stay on your phone. Prices come from the stores' public websites and can change, so check the store's page before you buy."
      ],
      "facts": [
        [
          "Price",
          "Free"
        ],
        [
          "Platform",
          "Android"
        ],
        [
          "Stores",
          "61 Indian stores, one search"
        ],
        [
          "Alerts",
          "Price-hit alerts for the cars you chase"
        ],
        [
          "Your data",
          "Chase list and garage stay on your phone. No sign-in, no ads."
        ]
      ],
      "colors": {
        "bg": "#1F2024",
        "bg2": "#121316",
        "accent": "#E4572E",
        "accent2": "#7BC96F",
        "soft": "#F3EFE6",
        "text": "#FFFFFF",
        "btnBg": "#F3EFE6",
        "btnText": "#1F2024"
      },
      "category": "application"
    },
    {
      "slug": "renewly",
      "name": "Renewly",
      "kind": "Family documents",
      "tagline": "Your family's documents, always valid.",
      "points": [
        "Scan and find the expiry",
        "Reminders before it's late",
        "The whole family, privately"
      ],
      "platform": "Android",
      "stage": "build",
      "stageNote": "Being built right now",
      "icon": "renewly/icon.png",
      "playUrl": "",
      "screens": [
        {
          "src": "renewly/screens/1.jpg",
          "caption": "All your family's documents, in one safe place"
        },
        {
          "src": "renewly/screens/2.jpg",
          "caption": "Scan once and Renewly reads the type, owner and expiry"
        },
        {
          "src": "renewly/screens/3.jpg",
          "caption": "Reminders before anything runs out, at your time"
        },
        {
          "src": "renewly/screens/4.jpg",
          "caption": "Everyone in one family vault: people, vehicles and homes"
        },
        {
          "src": "renewly/screens/5.jpg",
          "caption": "Know the fee, papers and steps to renew"
        },
        {
          "src": "renewly/screens/6.jpg",
          "caption": "Loans and EMIs: scan the loan letter, get reminded"
        },
        {
          "src": "renewly/screens/7.jpg",
          "caption": "Share a watermarked copy, not your original"
        },
        {
          "src": "renewly/screens/8.jpg",
          "caption": "Private by design: encrypted on your phone, no account"
        }
      ],
      "about": [
        "Renewly keeps your family's passports, IDs, licences, insurance policies and vehicle papers in one private place on your phone, and makes sure none of them quietly runs out.",
        "Scan a document or import a stack of PDFs: Renewly reads the expiry date, sorts each one by type and person, and reminds you 30 days, 10 days, or on the day, whichever you choose.",
        "Everything is encrypted on your phone with app lock, with no sign-in, no ads and no tracking. It is free, with unlimited family members and documents, and sync between phones through your own Google Drive is coming soon."
      ],
      "facts": [
        [
          "Price",
          "Free now · Plus later, one payment"
        ],
        [
          "Platform",
          "Android"
        ],
        [
          "Reads",
          "Photos and PDFs, many at once"
        ],
        [
          "Backup",
          "Free encrypted backup file"
        ],
        [
          "Your data",
          "Encrypted on your phone. No sign-in, no ads."
        ]
      ],
      "colors": {
        "bg": "#0F766E",
        "bg2": "#0B3B37",
        "accent": "#2DD4BF",
        "accent2": "#F79009",
        "soft": "#CCFBF1",
        "text": "#FFFFFF",
        "btnBg": "#FFFFFF",
        "btnText": "#0F766E"
      },
      "videos": [
        {
          "youtube": "https://www.youtube.com/watch?v=QrIIkSRAAU0",
          "title": "Renewly: Never Miss a Passport, ID or Insurance Renewal | Family Document Vault for Android"
        }
      ],
      "featured": false,
      "pricing": {
        "show": true,
        "title": "Free now. Plus, once.",
        "lead": "Every feature is free while Renewly grows. When Plus arrives it will be one payment, no subscription, and everyone who installed before keeps everything free.",
        "free": {
          "name": "Always free",
          "amount": "Free",
          "items": [
            "Scan a document and the expiry date is read on your phone",
            "You and up to 3 family members",
            "15 documents",
            "Reminders from 90 days to 1 day before, at your time",
            "How to renew: fee, papers and steps",
            "App lock, encryption on your phone and a backup file",
            "1 loan with EMI reminders",
            "5 safe shares a month",
            "Emergency card for yourself"
          ]
        },
        "pro": {
          "name": "Renewly Plus",
          "badge": "Coming later",
          "soon": true,
          "soonText": "One payment",
          "note": "pay once, keep it",
          "groups": [
            {
              "title": "Your whole family",
              "items": [
                {
                  "text": "Everyone in your family",
                  "note": "free: you + 3"
                },
                {
                  "text": "Unlimited documents",
                  "note": "free: 15"
                },
                {
                  "text": "Emergency cards for everyone",
                  "note": "free: yours"
                }
              ]
            },
            {
              "title": "Stay on top",
              "items": [
                {
                  "text": "Unlimited loans and EMIs",
                  "note": "free: 1"
                },
                {
                  "text": "Home-screen widget",
                  "note": ""
                },
                {
                  "text": "Every version of a document",
                  "note": "free: the latest"
                }
              ]
            },
            {
              "title": "Share and import",
              "items": [
                {
                  "text": "Unlimited safe shares",
                  "note": "free: 5 a month"
                },
                {
                  "text": "Import any number of files at once",
                  "note": "free: 3"
                },
                {
                  "text": "Sync between family phones",
                  "note": "coming soon"
                }
              ]
            }
          ]
        }
      },
      "category": "application"
    },
    {
      "slug": "wealthon",
      "name": "WealthOn",
      "kind": "Personal finance",
      "tagline": "Know what's safe to spend. Get out of EMIs sooner.",
      "points": [
        "Safe to spend",
        "Due radar",
        "EMI payoff plan"
      ],
      "platform": "Android",
      "stage": "live",
      "stageNote": "On Google Play",
      "icon": "wealthon/icon.png",
      "playUrl": "https://play.google.com/store/apps/details?id=com.suriya.wealthon",
      "screens": [
        {
          "src": "wealthon/screens/mwib0cxf0.jpg",
          "caption": ""
        },
        {
          "src": "wealthon/screens/mwib0cyk1.jpg",
          "caption": ""
        },
        {
          "src": "wealthon/screens/mwib0czo2.jpg",
          "caption": ""
        },
        {
          "src": "wealthon/screens/mwib0d0r3.jpg",
          "caption": ""
        },
        {
          "src": "wealthon/screens/mwib0d1u4.jpg",
          "caption": ""
        },
        {
          "src": "wealthon/screens/mwib0d2t5.jpg",
          "caption": ""
        },
        {
          "src": "wealthon/screens/mwib0d3y6.jpg",
          "caption": ""
        },
        {
          "src": "wealthon/screens/mwib0d507.jpg",
          "caption": ""
        }
      ],
      "videos": [
        {
          "youtube": "https://youtu.be/Ihw48xZoQNo?si=9E2pCuHnT_FN_QoB",
          "title": "WealthOn: know what’s safe to spend | free budget & debt app"
        }
      ],
      "about": [
        "WealthOn is a personal finance app for people juggling a salary, bills and EMIs. Instead of charts you have to study, it gives you one clear number: what's safe to spend today, after your loans, bills and savings are set aside.",
        "It keeps every due date on one calendar and warns you before money runs short. It shows the day your last loan ends and how paying a little extra brings it closer, and it tells you whether you can afford something before you buy it.",
        "Getting started takes moments: import a bank statement from any bank, or add a spend in two taps, even from the home-screen widget."
      ],
      "facts": [
        [
          "Price",
          "Free · Pro ₹199 one-time"
        ],
        [
          "Platform",
          "Android"
        ],
        [
          "Statement import",
          "PDF, Excel or CSV, any bank"
        ],
        [
          "Currency",
          "Any currency"
        ],
        [
          "Your data",
          "Stays on your phone. No login, no bank link, no ads."
        ]
      ],
      "colors": {
        "bg": "#1E3A8A",
        "bg2": "#14285F",
        "accent": "#EB6834",
        "accent2": "#12B76A",
        "soft": "#C7D2FE",
        "text": "#FFFFFF",
        "btnBg": "#FFFFFF",
        "btnText": "#1E3A8A"
      },
      "pricing": {
        "show": true,
        "title": "Free, always. Pro, once.",
        "lead": "Everything you need is free. Pro is one payment, no subscription.",
        "free": {
          "name": "Free, always",
          "amount": "₹0",
          "items": [
            "Safe to spend, every day",
            "What’s due, with the low balance warning",
            "This month’s plan and answers to your money questions",
            "Speak or type to add a spend, or use the widget",
            "Can I afford it? (four ways to pay) and Thinking about",
            "Debt-free date, days of freedom and the payoff planner",
            "Next month preview, the money check-up and yearly bills",
            "Budgets, loans and EMIs, 2 credit cards",
            "1 statement import a month (the first one sorted by AI)",
            "Your days, evening check-in, round-ups and Your week",
            "Money score, 1 spending alert, 5 widgets",
            "Any currency, reminders, weekly automatic backup, app lock, CSV export"
          ]
        },
        "pro": {
          "name": "WealthOn Pro",
          "badge": "One payment",
          "note": "pay once, keep it",
          "groups": [
            {
              "title": "Save money",
              "items": [
                {
                  "text": "Spending alerts for every shop and category",
                  "note": "free: 1 alert"
                },
                {
                  "text": "Subscriptions finder with price-rise alerts",
                  "note": ""
                },
                {
                  "text": "Every credit card",
                  "note": "free: 2"
                }
              ]
            },
            {
              "title": "Save time with AI",
              "items": [
                {
                  "text": "Unlimited statement imports",
                  "note": "free: 1 a month"
                },
                {
                  "text": "AI sorting on every import",
                  "note": "free: first import"
                },
                {
                  "text": "Read any statement with AI",
                  "note": "free: once"
                },
                {
                  "text": "Coach’s words",
                  "note": ""
                }
              ]
            },
            {
              "title": "See the big picture",
              "items": [
                {
                  "text": "Analytics for 3 months, 6 months and a year",
                  "note": ""
                },
                {
                  "text": "Money score history and details",
                  "note": ""
                },
                {
                  "text": "Monthly PDF report",
                  "note": ""
                }
              ]
            },
            {
              "title": "Make it yours",
              "items": [
                {
                  "text": "All 16 widgets",
                  "note": "free: 5"
                },
                {
                  "text": "Daily backup",
                  "note": "free: weekly"
                },
                {
                  "text": "Unlimited goals, lend & borrow and repeats",
                  "note": "free: 3 goals, 2 people, 10 repeats"
                },
                {
                  "text": "Receipt photos",
                  "note": ""
                },
                {
                  "text": "Extra colours",
                  "note": ""
                }
              ]
            }
          ]
        }
      },
      "featured": true,
      "category": "application"
    },
    {
      "slug": "noctyl",
      "name": "Noctyl",
      "hidden": true,
      "kind": "Icons & widgets",
      "tagline": "Dark, minimal icons and useful home-screen widgets.",
      "points": [
        "Dark icon set",
        "Home-screen widgets",
        "Your accent colour"
      ],
      "platform": "Android",
      "stage": "build",
      "stageNote": "Being built right now",
      "icon": "noctyl/icon.png",
      "playUrl": "",
      "about": [
        "Noctyl brings a calm, dark look to your home screen: a set of minimal icons plus useful widgets, applied straight from the app without needing an extra launcher.",
        "Pick your accent colour, icon size and shape, then add widgets like clocks and media controls. A full Noctyl launcher is planned for later."
      ],
      "colors": {
        "bg": "#0B0B0C",
        "bg2": "#18181B",
        "accent": "#F5A524",
        "accent2": "#EDEDED",
        "soft": "#2A2A2F",
        "text": "#EDEDED",
        "btnBg": "#F5A524",
        "btnText": "#0B0B0C"
      },
      "category": "application"
    }
  ],
  "faq": [
    {
      "q": "Who is behind Forge Apps?",
      "a": "An independent studio in India that designs, builds and supports every app itself, from the first sketch to the replies in your inbox."
    },
    {
      "q": "Are your apps free?",
      "a": "Every app is free to start. Where there is an upgrade, it is clearly priced and one-time wherever possible. WealthOn Pro, for example, is a one-time ₹199."
    },
    {
      "q": "Do your apps collect my data?",
      "a": "We keep data on your phone wherever possible and never sell it. Each app has its own privacy policy on its page."
    },
    {
      "q": "How do I become a tester?",
      "a": "Enter your Google Play email in the [early access](#early) section. We add you to the test and email you the link, usually within a day."
    },
    {
      "q": "How do I delete my data?",
      "a": "Each app’s page has a “Delete your data” link that explains how to do it in the app or by email."
    },
    {
      "q": "Can I suggest an app idea?",
      "a": "Yes, please. [Send it here](contact/?topic=idea). Every idea is read, and the best ones end up in the forge."
    }
  ],
  "home": {
    "hero": {
      "label": "Independent product studio · Made in India",
      "title": "Useful products.\nThoughtfully *built.*",
      "text": "Forge Apps is an independent digital product studio. We design and build useful Android products with purpose, transparent pricing and privacy built into the foundation.",
      "textPhone": "Useful Android products, designed with purpose and built with care. Fairly priced and private by design.",
      "btn1": {
        "text": "Explore products",
        "href": "#work"
      },
      "btn2": {
        "text": "Meet the studio",
        "href": "about/"
      },
      "screens": [
        {
          "src": "assets/hero/wealthon-start.jpg",
          "label": "WealthOn",
          "app": "wealthon",
          "specs": "Status: Live on Google Play\nPrice: Free · Pro is one payment\nSign-up: None\nYour data: Stays on your phone"
        },
        {
          "src": "assets/hero/renewly-start.jpg",
          "label": "Renewly",
          "app": "renewly",
          "specs": "Status: Being built\nPrice: Free, no in-app purchases\nSign-up: None\nYour data: Stays on your phone"
        }
      ],
      "stamp": "Built in the forge",
      "log": [
        {
          "app": "wealthon",
          "steps": "safe to spend\ndue-date radar\nEMI payoff plan\nno sign-up\ndata stays on phone",
          "result": "live on Google Play",
          "next": "",
          "progress": 100,
          "specs": "Status: Live on Google Play\nPrice: Free · Pro is one payment\nSign-up: None\nYour data: Stays on your phone"
        },
        {
          "app": "renewly",
          "steps": "family vault\nexpiry reminders",
          "result": "",
          "next": "renewal steps",
          "progress": 64,
          "specs": "Status: Being built\nPrice: Free, no in-app purchases\nSign-up: None\nYour data: Stays on your phone"
        },
        {
          "app": "sixty4",
          "steps": "search 61 stores\nprice drops\nprice history\nbarcode scan\nchase alerts",
          "result": "",
          "next": "closed testing",
          "progress": 90,
          "specs": "Status: Closed testing\nPrice: Free, no ads\nSign-up: None\nYour data: Chase list stays on your phone"
        }
      ]
    },
    "sections": [
      {
        "id": "work",
        "desktop": true,
        "phone": true
      },
      {
        "id": "featured",
        "desktop": true,
        "phone": true
      },
      {
        "id": "why",
        "desktop": true,
        "phone": true
      },
      {
        "id": "how",
        "desktop": true,
        "phone": true
      },
      {
        "id": "reviews",
        "desktop": true,
        "phone": true
      },
      {
        "id": "stats",
        "desktop": true,
        "phone": true
      },
      {
        "id": "news",
        "desktop": true,
        "phone": true
      },
      {
        "id": "founder",
        "desktop": true,
        "phone": true
      },
      {
        "id": "early",
        "desktop": true,
        "phone": true
      },
      {
        "id": "faq",
        "desktop": true,
        "phone": true
      },
      {
        "id": "contact",
        "desktop": true,
        "phone": true
      }
    ],
    "pitch": {
      "app": "wealthon",
      "title": "New: WealthOn. Know what’s safe to spend today.",
      "text": "One number, after your loans, bills and savings are set aside. Free on Google Play."
    },
    "follow": {
      "kicker": "Follow the forge",
      "title": "Watch the next app take shape.",
      "text": "Sketches, build videos and launches, as they happen.",
      "instagram": "Screens & sketches",
      "youtube": "Demos & builds",
      "facebook": "News & launches"
    }
  },
  "phone": {
    "topRight": "getapp",
    "getApp": "auto",
    "under": "apps",
    "tabs": [
      {
        "id": "home",
        "on": true
      },
      {
        "id": "apps",
        "on": true
      },
      {
        "id": "updates",
        "on": true
      },
      {
        "id": "about",
        "on": true
      },
      {
        "id": "contact",
        "on": true
      },
      {
        "id": "approach",
        "on": false
      }
    ]
  },
  "theme": "soft",
  "nav": [
    {
      "label": "Home",
      "href": ""
    },
    {
      "label": "Ecosystem",
      "href": "ecosystem/"
    },
    {
      "label": "Products",
      "href": "products/",
      "children": [
        {
          "label": "Applications",
          "href": "products/#applications",
          "note": "Independent apps"
        },
        {
          "label": "Websites",
          "href": "products/#websites",
          "note": "Independent web properties"
        }
      ]
    },
    {
      "label": "About",
      "href": "about/"
    },
    {
      "label": "Updates",
      "href": "updates/"
    },
    {
      "label": "Contact",
      "href": "contact/"
    }
  ],
  "navCta": {
    "label": "Explore products",
    "href": "products/"
  },
  "story": {
    "hero": {
      "eyebrow": "Forge Apps · Independent product studio · Made in India",
      "title": "Independent products.\nOne engineering *foundation.*",
      "text": "Forge Apps develops independent digital products, supported by shared engineering for data, automation and AI. Each product stands on its own. Together they make one growing ecosystem."
    },
    "about": {
      "statement": "We build products that are useful by design, and keep improving them after launch.",
      "text": "Forge Apps is run by Suriya Kumar, who designs, builds and supports every product. There are no investors to please and no ads to sell, so every decision is about the person using the product.",
      "principles": [
        {
          "name": "Useful by design",
          "text": "Every product solves one real problem and does it properly."
        },
        {
          "name": "Privacy-conscious",
          "text": "We keep data on your phone wherever possible and never sell it. Each product's privacy policy says exactly what it does."
        },
        {
          "name": "Transparent pricing",
          "text": "Free to start. Upgrades are one payment, shown before you tap."
        },
        {
          "name": "Clear permissions",
          "text": "Each product asks only for what a feature needs, and its privacy policy says why."
        },
        {
          "name": "Continuous improvement",
          "text": "Regular updates after launch, shaped by what people tell us."
        }
      ]
    },
    "contact": {
      "title": "Have feedback, or an idea worth building?",
      "text": "Write to us about a product, a bug or an idea. Every message is read and answered personally."
    }
  },
  "ecosystem": {
    "intro": "Forge Apps is organised in layers. Products are what people use. Core systems are the permanent internal technology behind them. Shared capabilities are the engineering every product can draw on, so none of them starts from zero.",
    "layers": [
      {
        "id": "products",
        "name": "Products",
        "text": "Independent digital products that people use directly. Each has its own purpose, its own privacy policy and its own roadmap.",
        "items": [
          "Applications",
          "Websites"
        ]
      },
      {
        "id": "core",
        "name": "Core Systems",
        "text": "Permanent internal systems that Forge Apps runs for itself. They are not products and are not for sale.",
        "items": [
          "Forge Scraper"
        ]
      },
      {
        "id": "capabilities",
        "name": "Shared Capabilities",
        "text": "Engineering that products draw on, built once and reused.",
        "items": [
          "AI",
          "Automation",
          "Data",
          "Infrastructure",
          "Integrations",
          "Analytics"
        ]
      },
      {
        "id": "console",
        "name": "Forge Apps Console",
        "text": "The internal operating platform used to run and coordinate the ecosystem. It is private and is not a public product.",
        "items": []
      }
    ],
    "capabilities": [
      {
        "id": "ai",
        "name": "AI",
        "text": "Used where it removes tedious work, never to replace judgement.",
        "example": "WealthOn uses AI to sort and read bank statements."
      },
      {
        "id": "automation",
        "name": "Automation",
        "text": "Routine work is automated so products can stay small and calm.",
        "example": "Renewly reminds you before a document expires. Sixty4 notifies you when a price hits your target."
      },
      {
        "id": "data",
        "name": "Data",
        "text": "Public information is collected and organised so products can show something current.",
        "example": "Sixty4 compares prices across 61 Indian online stores."
      },
      {
        "id": "infrastructure",
        "name": "Infrastructure",
        "text": "Where a product needs a server, it runs on managed cloud services, kept as small as the product allows.",
        "example": ""
      },
      {
        "id": "integrations",
        "name": "Integrations",
        "text": "Products connect to the services people already use.",
        "example": "Products reach people through Google Play. Renewly can optionally back up, encrypted, to your own Google Drive."
      },
      {
        "id": "analytics",
        "name": "Analytics",
        "text": "Website usage is measured in aggregate, respecting visitor consent choices, to see what people find useful.",
        "example": ""
      }
    ],
    "coreSystems": [
      {
        "id": "forge-scraper",
        "name": "Forge Scraper",
        "status": "internal",
        "text": "An internal data-collection and extraction system. It gathers the public information some products rely on, such as store prices for Sixty4. Forge Apps uses it for itself. It is not a product and is not offered to others."
      }
    ],
    "console": {
      "name": "Forge Apps Console",
      "status": "internal",
      "text": "The internal operating platform Forge Apps uses to run and coordinate its ecosystem. It is private and is not a public product."
    },
    "lifecycle": [
      {
        "n": "01",
        "name": "Discover",
        "text": "Find a real problem worth solving."
      },
      {
        "n": "02",
        "name": "Research",
        "text": "See how people solve it today, and what they dislike about it."
      },
      {
        "n": "03",
        "name": "Build",
        "text": "Design and engineer it as an independent product."
      },
      {
        "n": "04",
        "name": "Launch",
        "text": "Release in stages: a closed test first, then Google Play."
      },
      {
        "n": "05",
        "name": "Improve",
        "text": "Keep refining from real feedback and real usage."
      }
    ],
    "phases": [
      {
        "name": "Idea to launch",
        "covers": "Discover, Research, Build, Launch",
        "text": "Before launch, every idea moves through a structured path from first question to release."
      },
      {
        "name": "After launch",
        "covers": "Improve",
        "text": "Once a product is out, it joins the ecosystem and is looked after continuously: updates, feedback and reviews."
      }
    ]
  },
  "playName": "Forge Apps Labs",
  "playDevUrl": "https://play.google.com/store/apps/developer?id=Forge+Apps+Labs",
  "stats": {
    "tiles": [
      "rating",
      "reviews",
      "updates",
      "apps"
    ],
    "custom": []
  },
  "reviews": {
    "home": true,
    "apps": {},
    "hide": [],
    "pin": [],
    "rating": {}
  }
};
