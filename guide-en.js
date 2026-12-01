const APP_GUIDE_CHAPTERS_EN = [
  { id: "home", number: "1", tabLabel: "1. Home", title: "1. Getting Started, Navigation & Home", subtitle: "First launch, screen switching, daily summary & wheel picker", icon: "ph-house" },
  { id: "menu", number: "2", tabLabel: "2. Menu", title: "2. Menu & App Settings", subtitle: "Appearance, language, backup, data safety & privacy", icon: "ph-folder-open" },
  { id: "profile", number: "3", tabLabel: "3. Profile", title: "3. My Profile, Health History & Summary", subtitle: "Basic info, health records, indefinite lab archive & preferences", icon: "ph-user" },
  { id: "lifestyle", number: "4", tabLabel: "4. Food & Sport", title: "4. Food & Activity", subtitle: "Meals, cuisine lists, meal wizard, activity & weight/waist", icon: "ph-fork-knife" },
  { id: "measurements", number: "5", tabLabel: "5. Metrics", title: "5. Measurements & Smart Reminders", subtitle: "Water, sleep, blood glucose, blood pressure, symptoms & medicines", icon: "ph-heartbeat" },
  { id: "records", number: "6", tabLabel: "6. Records", title: "6. Records, Charts & Patient History", subtitle: "History filters, notes, tracking charts & doctor-ready story", icon: "ph-chart-line-up" }
];

const APP_GUIDE_EN = [
  {
    id: "home-start", chapterId: "home", number: "1.1", icon: "ph-sparkle",
    title: "First Launch, Intro Screens & Top Bar",
    path: "Top Bar › GLK AI · ⓘ Guide · Reminder Bell · Menu",
    benefit: "From the very first moment you open the app, your entire health diary stays strictly on your own phone—nothing is ever sent away without your choice. Three clean top-bar shortcuts give you instant access to this guide, reminders, and the main menu.",
    steps: [
      "Swipe through the short intro cards with NEXT or tap SKIP to start right away.",
      "Tap GLK AI | ⓘ Guide at the top left anytime to reopen this complete Introduction & User Guide.",
      "Tap the bell icon at the top right to jump straight to Smart Reminders; an indicator appears whenever an alert is active.",
      "Tap the folder-style Menu icon at the far right to access My Profile, Theme, Language, Settings, and Privacy."
    ]
  },
  {
    id: "home-nav", chapterId: "home", number: "1.2", icon: "ph-compass",
    title: "Bottom Navigation Bar & Screen Switching",
    path: "Bottom Bar › Home · Food & Activity · Measurements · Records",
    benefit: "Four main screens sit right under your thumb—your active section glows in signature orange while inactive tabs stay calm and neutral, so you always know exactly where you are.",
    steps: [
      "Tap the Home icon on the left to view Today's Summary.",
      "Tap the second icon for Food & Activity to log meals, exercise, and weight/waist.",
      "Tap the third icon for Measurements to log sleep, blood glucose, blood pressure, symptoms, and medicines.",
      "Tap the chart icon on the right for Records to browse past days, notes, charts, and Patient History.",
      "Closing any sub-screen opened from Menu with × returns you directly to Menu; pressing × on Menu itself returns you to Home."
    ]
  },
  {
    id: "home-summary", chapterId: "home", number: "1.3", icon: "ph-squares-four",
    title: "Today's Summary & Quick + Entry",
    path: "Home › TODAY'S SUMMARY",
    benefit: "See your daily water, calories, sleep, activity, measurements, and medicines at a single glance. Drag rows into your favorite order so what matters most to you appears right at the top.",
    steps: [
      "Check the live clock and all active summary rows under TODAY'S SUMMARY.",
      "Tap the + button on the right of any row to add a new record immediately.",
      "Watch the progress bars under Water and Calories to track how close you are to your personal daily goals.",
      "Press and hold the dotted drag handle on the left of any row to reorder cards up or down.",
      "Check the bottom of the card for today's date and any active daily reminders."
    ]
  },
  {
    id: "home-detail-passive", chapterId: "home", number: "1.4", icon: "ph-toggle-right",
    title: "Daily Details & Inactive Trackers",
    path: "Home › Module Row · INACTIVE TRACKING",
    benefit: "Hide any tracker you are not currently using to keep Home calm and uncluttered—your past records are never deleted and can be brought back with a single tap.",
    steps: [
      "Tap the middle of any row on Home to open its daily detail window.",
      "Switch TRACKING ACTIVE to TRACKING INACTIVE in the window header to remove it from Home while preserving all history.",
      "Tap the INACTIVE TRACKING tab just above the bottom navigation bar to view paused modules.",
      "Tap a paused module icon and switch it back to TRACKING ACTIVE anytime.",
      "Tap × at the top right to close the window."
    ]
  },
  {
    id: "home-wheel-units", chapterId: "home", number: "1.5", icon: "ph-hand-swipe-up",
    title: "Scroll Wheel Picker & Unit Switching",
    path: "Numeric, Date & Time Fields › Press & Hold · Unit Switchers",
    benefit: "Enter numbers, dates, and times smoothly with one finger—no clumsy keyboard typing on small screens. Switch effortlessly between minutes/hours and milliliters/liters whenever you prefer.",
    steps: [
      "Press and hold a supported number, date, or time field to open the scroll picker.",
      "Drag columns up or down to pick your exact value and check the total shown at the top.",
      "Use CLEAR to empty, CANCEL to keep the previous value, or APPLY to confirm.",
      "In duration fields, tap the min / hr switcher or the unit suffix beside the box to switch units automatically.",
      "In water goal and fluid fields, use the ml / L switcher the exact same way."
    ]
  },
  {
    id: "menu-overview", chapterId: "menu", number: "2.1", icon: "ph-folder-open",
    title: "Menu Window & Layered Navigation",
    path: "Top Bar › Menu",
    benefit: "Your profile, display theme, language, backups, and privacy notes live in one clean hub—and closing any sub-page takes you straight back to Menu instead of kicking you out.",
    steps: [
      "Tap the Menu button at the top right.",
      "Choose Theme / Appearance, Language, My Profile, Settings, or Use and Privacy.",
      "Tap × inside any sub-window to return straight to Menu.",
      "Tap × on Menu itself when you are ready to go back to Home."
    ]
  },
  {
    id: "menu-theme", chapterId: "menu", number: "2.2", icon: "ph-sun-dim",
    title: "Theme / Appearance",
    path: "Menu › Theme / Appearance",
    benefit: "Enjoy crisp daylight readability in Light mode or soothing eye comfort at night in Dark mode—or let the app follow your phone automatically.",
    steps: [
      "Open Menu and tap Theme / Appearance.",
      "Select System, Light, or Dark.",
      "The screen updates immediately; tap × to return to Menu."
    ]
  },
  {
    id: "menu-language", chapterId: "menu", number: "2.3", icon: "ph-translate",
    title: "Language",
    path: "Menu › Language / Dil",
    benefit: "Switch between Turkish and English in one tap whenever you want to read the app or share a report in another language.",
    steps: [
      "Open Menu and tap Language / Dil.",
      "Select Türkçe or English.",
      "All menus, buttons, and guide sections switch instantly; tap × to go back to Menu."
    ]
  },
  {
    id: "menu-settings-data", chapterId: "menu", number: "2.4", icon: "ph-shield-check",
    title: "Settings & Data (Backup, Restore & Reset)",
    path: "Menu › Settings (Settings & Data)",
    benefit: "All your readings, profile, patient history, and IndexedDB lab PDFs/photos stay safely on your device without cloud tracking. The paired dual-file backup system keeps your latest backup at the top of A → Z folders and verifies file pairing before restoring.",
    steps: [
      "Open Menu and tap Settings to view Settings & Data; tap Watch Intro under About App anytime to replay the welcome slides.",
      "Under Backup, tap Save Backup to download two paired files: [Counter]GLK[YYMMDD].json (e.g. 999GLK261201.json) for your app, profile, readings, and history data, plus [Counter]GLK[YYMMDD]Tahlil.idb.json (e.g. 999GLK261201Tahlil.idb.json) for your IndexedDB lab PDFs and photos.",
      "The counter starts at 999 and decrements by 1 on each new backup (999, 998, 997… 000) so your newest backup always sorts first in standard A → Z file lists; after 000 it wraps back to 999, and both files embed the exact exportedAt timestamp.",
      "Tap Import Backup and select both paired files together, or select the main .json file first. If only the main .json file (e.g. 999GLK261201.json) is selected, nothing is written yet—the app clearly displays the exact matching 2nd filename (999GLK261201Tahlil.idb.json) and asks you to select it.",
      "Once the matching 2nd file is verified, both main data and IndexedDB lab documents are restored and all open views refresh immediately. If you do not have the 2nd file, use Continue Without 2nd File, read the explicit WARNING, and confirm before restoring main data only.",
      "In Danger Zone, Reset Foods clears only food lists while Delete Everything resets the entire app after confirmation—always save a backup first."
    ]
  },
  {
    id: "menu-privacy", chapterId: "menu", number: "2.5", icon: "ph-lock-key",
    title: "Use and Privacy",
    path: "Menu › Use and Privacy",
    benefit: "Read every detail about personal diary scope, on-device storage, voluntary sharing, and reminder limits directly inside the app without opening external pages.",
    steps: [
      "Open Menu and tap Use and Privacy (or tap Intended use and privacy at the bottom of Records).",
      "Review Intended use, On-device storage, User-initiated sharing, Deletion and security, Reminders and limitations, and Publisher and contact.",
      "Tap OK or × to return."
    ]
  },
  {
    id: "profile-basic", chapterId: "profile", number: "3.1", icon: "ph-identification-card",
    title: "My Profile & Basic Information",
    path: "Menu › My Profile › Basic information",
    benefit: "Enter your core details once and every calculation and report adapts automatically. Green checkmarks show completed answers while red counts highlight what is still blank.",
    steps: [
      "Open Menu › My Profile; tap the exclamation icon beside the heading to view Profile help.",
      "Open Basic information and enter your name, date of birth, height, weight, waist circumference, and sex.",
      "When height, waist, sex, and birth date are filled, Estimated body fat · RFM calculates automatically.",
      "Changes save automatically as you go and also when closing with ×."
    ]
  },
  {
    id: "profile-chronic", chapterId: "profile", number: "3.2", icon: "ph-first-aid-kit",
    title: "My Health Information — Chronic Conditions & Linked Medicines",
    path: "Menu › My Profile › My health information › Chronic conditions",
    benefit: "Organize ongoing health conditions like diabetes, hypertension, thyroid, or asthma together with the exact medicines linked to each one, ready for any clinical appointment.",
    steps: [
      "Open My Profile › My health information › Chronic conditions.",
      "Pick a condition from the list or use Add my own if it is not listed.",
      "Answer follow-up questions such as diagnosis year, home blood pressure target, or daily fluid guidance.",
      "Link existing or new medicines under Add products used for this condition.",
      "Use the delete icon on any card if you ever need to remove an entry."
    ]
  },
  {
    id: "profile-allergies-history-family", chapterId: "profile", number: "3.3", icon: "ph-heartbeat",
    title: "My Health Information — Allergies, Surgeries & Family History",
    path: "Menu › My Profile › My health information › Allergies · Surgeries · Family",
    benefit: "Keep vital safety information—allergens, reactions, past surgeries, implants, and separate parent/relative history cards—clearly organized and ready when seconds matter.",
    steps: [
      "Open Allergies and reactions, tap + ADD ALLERGY RECORD, and record the allergen, type, reaction, and approximate date.",
      "Open Surgery, injury and treatment, tap + ADD NEW RECORD, and enter the procedure, date, lasting effects, and implants.",
      "Open Family history and create separate cards for each relative (such as Mother or Father) with their conditions.",
      "Tap the trash icon on any card to remove outdated entries."
    ]
  },
  {
    id: "profile-lifestyle-clinical", chapterId: "profile", number: "3.4", icon: "ph-clipboard-text",
    title: "My Health Information — Daily Life, Symptoms, Habits, Devices & Vaccines",
    path: "Menu › My Profile › My health information › Sub-cards",
    benefit: "Capture mobility challenges, recurring symptoms, tobacco/alcohol habits, medical devices, and vaccination dates in one tidy timeline so nothing slips your mind.",
    steps: [
      "Open Daily life and limitations to note any walking, balance, vision, hearing, or self-care difficulties.",
      "Open Symptom prompts to select recurring symptoms with onset, frequency, and recent changes.",
      "Record smoking and alcohol details under Tobacco and alcohol.",
      "Add devices or vaccines with dates under Devices and implants and Vaccinations."
    ]
  },
  {
    id: "profile-labs", chapterId: "profile", number: "3.5", icon: "ph-flask",
    title: "Tests and Checkups (Indefinite Document Archive)",
    path: "Menu › My Profile › My health information › Tests and checkups",
    benefit: "Never misplace a blood test or imaging result again. Attach photos, camera captures, or PDF reports to build an indefinite personal lab archive right inside your phone.",
    steps: [
      "Open Tests and checkups inside My health information and tap + Add Lab / Checkup.",
      "Choose Single Lab Result or Multi-Document / PDF Bundle at the top.",
      "For a single test, enter test name, date, result value, and note; for a multi-document bundle, enter the Document / Lab Bundle Title (such as 15.10.2025 MY LAB RESULTS), date, and note.",
      "Use Upload File / PDF or Camera to attach one or more photos and PDF files, then tap Save.",
      "Tap any attachment thumbnail to inspect the full document inside the app, or edit/delete anytime using its card buttons."
    ]
  },
  {
    id: "profile-meds", chapterId: "profile", number: "3.6", icon: "ph-pill",
    title: "My Vitamins & Medicines (Central List)",
    path: "Menu › My Profile › My vitamins/medicines",
    benefit: "Manage every medicine, vitamin, and supplement from one single place—every change syncs immediately to Home, Nutrition, Activity, Measurements, and Patient History.",
    steps: [
      "Open My vitamins/medicines inside My Profile.",
      "Tap Add medicine, fill in name, type, strength, schedule, timing, and visible modules, then tap SAVE.",
      "Use a product's edit button to adjust dosage or timing anytime.",
      "Remove discontinued items using the delete icon."
    ]
  },
  {
    id: "profile-preferences", chapterId: "profile", number: "3.7", icon: "ph-sliders-horizontal",
    title: "My Preferences and Tracking (Step-by-Step Setup)",
    path: "Menu › My Profile › My Preferences and Tracking",
    benefit: "Tailor the app to your daily rhythm one clean step at a time—active modules, movement/water/calorie goals, sleep schedule, and avoided foods stay neatly separated.",
    steps: [
      "Open My Preferences and Tracking; opening one step smoothly closes the previous one to keep focus sharp.",
      "Set movement habits and goals (in min or hr) under Daily movement and exercise and Sport and recovery details.",
      "Configure your usual sleep/wake times under Sleep tracking.",
      "Enter daily water (ml or L), calorie, and movement goals under Treatment and Doctor's Specific Recommendations.",
      "Choose avoided foods under Food preferences so matching items show an alert badge during meal search.",
      "Toggle modules Active/Inactive under Tracking Modules and optionally pause reminders for inactive ones."
    ]
  },
  {
    id: "profile-summary", chapterId: "profile", number: "3.8", icon: "ph-file-magnifying-glass",
    title: "Profile Summary / Personal Profile Report & Quick Edit",
    path: "Menu › My Profile › Profile summary (PERSONAL PROFILE REPORT)",
    benefit: "Review your entire profile as a clean personal report and fix any detail on the spot using the orange pencil button—without hunting through long forms.",
    steps: [
      "Open Profile summary at the bottom of My Profile to view your PERSONAL PROFILE REPORT.",
      "Tap the orange pencil icon on the right of any editable row to open the quick editor.",
      "Edit the value and tap SAVE to sync immediately across every screen and report.",
      "Tap CANCEL to leave everything untouched, or Delete on the same row to remove a record.",
      "Rows with a red-slashed disabled pencil (like Estimated body fat · RFM) are calculated automatically and update whenever your measurements change."
    ]
  },
  {
    id: "lifestyle-nutrition", chapterId: "lifestyle", number: "4.1", icon: "ph-carrot",
    title: "Nutrition — Food Search, Portions & Meal Logging",
    path: "Food & Activity › NUTRITION › SEARCH / SELECT FOODS",
    benefit: "Log meals in seconds with smart search, everyday units, and instant avoided-food warning badges so your daily calories and nutrients stay effortlessly accurate.",
    steps: [
      "Open Food & Activity › NUTRITION.",
      "Type a food or drink into SEARCH / SELECT FOODS and pick a match.",
      "Choose quantity and unit (Gram, Milliliter, Piece, Portion, Bowl, Glass, Slice, Cup) and tap ADD.",
      "Review your items under What I Ate & Drank and adjust date/time if needed.",
      "Tap SAVE to log the meal and update Home's Calories bar immediately."
    ]
  },
  {
    id: "lifestyle-meal-meds", chapterId: "lifestyle", number: "4.2", icon: "ph-pill",
    title: "Meal Medicines Card",
    path: "Food & Activity › NUTRITION › MEAL MEDICINES",
    benefit: "Mark medicines taken before, with, or after meals right inside your meal screen—full-width single-row cards keep long medicine names crisp and readable.",
    steps: [
      "Expand MEAL MEDICINES inside NUTRITION.",
      "Tap a medicine card to mark it taken; the card turns vibrant and its counter updates immediately.",
      "Single-dose medicines stop at 1/1 without overcounting; meal-based medicines increment per meal (1/3, 2/3, 3/3).",
      "Tap the pencil icon on the right to open the action bar (undo ↻, edit, delete, reminder)."
    ]
  },
  {
    id: "lifestyle-food-lists", chapterId: "lifestyle", number: "4.3", icon: "ph-globe",
    title: "List Settings — Cuisines, Diets & Loaded Lists",
    path: "Food & Activity › NUTRITION › LIST SETTINGS › CUISINE & DIET",
    benefit: "Keep only the cuisines and diet styles you actually eat active so your food search stays fast, relevant, and clutter-free.",
    steps: [
      "Open NUTRITION › LIST SETTINGS › CUISINE & DIET.",
      "Tap READY LISTS to pick from cuisines (Turkish, Italian, French, German, British, Japanese, Chinese, Indian, Mexican, Thai Cuisine) and diets (DASH, Mediterranean, Ketogenic, Paleo, Low-carb, Low-fat, High-protein, Vegetarian, Vegan).",
      "Check your selections and tap Add lists.",
      "Toggle loaded lists on/off anytime under MY LOADED LISTS or via the quick badges above food search.",
      "Use Clear entire food list if you want to start fresh."
    ]
  },
  {
    id: "lifestyle-diet-custom", chapterId: "lifestyle", number: "4.4", icon: "ph-notebook",
    title: "Diet / Meal Plan, Custom Foods & Custom Cuisines",
    path: "NUTRITION › LIST SETTINGS › DIET/MEAL PLAN · Edit Food · ADD CUISINE",
    benefit: "Add homemade dishes, special recipes, personal meal goals, or entirely custom cuisines so every favorite dish counts accurately.",
    steps: [
      "Tap DIET/MEAL PLAN inside LIST SETTINGS to set your diet plan and meal goals, then tap SAVE.",
      "Use Edit food to add or adjust a food's name, unit, and Protein, Carbohydrate, Sugar, Fat, and Salt values, then tap Save.",
      "Remove unwanted items using REMOVE FOOD FROM LIST inside the same window.",
      "Tap ADD CUISINE inside READY LISTS to create and import your own custom cuisine list."
    ]
  },
  {
    id: "lifestyle-wizard", chapterId: "lifestyle", number: "4.5", icon: "ph-magic-wand",
    title: "Meal Wizard (Create Lists with AI)",
    path: "Food & Activity › NUTRITION › LIST SETTINGS › MEAL WIZARD",
    benefit: "Turn a dietitian's plan or custom cuisine idea into a ready-to-search food list without typing items one by one.",
    steps: [
      "Open NUTRITION › LIST SETTINGS › MEAL WIZARD (tap HELP anytime for tips).",
      "Select your cuisine (or Type my own), diet plan, and number of foods.",
      "Pick your AI assistant (Gemini, GPT, Claude, DeepSeek, or Grok).",
      "Tap COPY PROMPT & OPEN AI, paste into the chat, and copy the returned list.",
      "Return to the app, open I HAVE A RESPONSE › Paste List, tap Paste from clipboard, and tap ADD TO LIST."
    ]
  },
  {
    id: "lifestyle-activity", chapterId: "lifestyle", number: "4.6", icon: "ph-person-simple-run",
    title: "Activity Tracking & Activity Supplements",
    path: "Food & Activity › ACTIVITY · ACTIVITY SUPPLEMENTS",
    benefit: "Record walks, workouts, swimming, or household movement with duration, pace, and effort—see estimated energy burn immediately and log sport supplements right alongside.",
    steps: [
      "Open Food & Activity › ACTIVITY and tap an activity card.",
      "Tap ADD ACTIVITY if yours is not listed; choose a match or pair your custom name with a similar movement type.",
      "Enter duration (in min or hr), select Pace (Light, Moderate, High) and effort (Easy, Ideal, Hard).",
      "Tap the info icon beside estimated calories to view how the estimate is computed.",
      "Mark any pre-workout or sport supplements under ACTIVITY SUPPLEMENTS and tap SAVE."
    ]
  },
  {
    id: "lifestyle-body", chapterId: "lifestyle", number: "4.7", icon: "ph-scales",
    title: "Weight, Waist & Estimated Body Fat",
    path: "Food & Activity › WEIGHT/WAIST (or Home › Weight/Waist +)",
    benefit: "Track real progress in weight, waist size, and estimated body fat over time—with smart countdowns that shift automatically from days to hours as measurement day arrives.",
    steps: [
      "Open WEIGHT/WAIST under Food & Activity or tap + on Home's Weight/Waist row.",
      "Confirm date and time, then enter Weight (kg), Waist (cm), optional Body fat, and note.",
      "Check automatic Estimated body fat · RFM when profile height, sex, and birth date are entered.",
      "Tap SAVE—the smart reminder countdown resets automatically for your next cycle.",
      "Compare current progress with your Initial profile measurements card below."
    ]
  },
  {
    id: "measurements-water", chapterId: "measurements", number: "5.1", icon: "ph-drop",
    title: "Water Tracking",
    path: "Home › Water +",
    benefit: "Log every glass or bottle in seconds and watch your daily hydration bar fill toward your personal goal.",
    steps: [
      "Tap + on the Water row on Home.",
      "Select the amount in ml or L and confirm.",
      "Log each drink through the day to watch your daily total climb.",
      "Tap the Water row to view today's entries, or use the water filter in Records to edit older logs."
    ]
  },
  {
    id: "measurements-sleep", chapterId: "measurements", number: "5.2", icon: "ph-moon-stars",
    title: "Sleep Tracking",
    path: "Measurements › SLEEP (or Home › Sleep +)",
    benefit: "Start and finish sleep tracking in one tap and compare your last three nights side by side on a clear timeline.",
    steps: [
      "Open SLEEP under Measurements or tap + on Home's Sleep row.",
      "Tap START SLEEP RECORD when going to bed; Home displays In progress overnight.",
      "Tap END SLEEP RECORD when you wake, pick any sleep notes or feelings, and save.",
      "Tap Home's Sleep row anytime to open LAST SLEEP DURATION and review your last three nights."
    ]
  },
  {
    id: "measurements-glucose", chapterId: "measurements", number: "5.3", icon: "ph-drop-half-bottom",
    title: "Blood Glucose",
    path: "Measurements › BLOOD GLUCOSE",
    benefit: "Save every meter reading alongside its exact context—fasting, pre-meal, 2-hour post-meal, or check—so daily trends stay crystal clear.",
    steps: [
      "Open Measurements › BLOOD GLUCOSE.",
      "Check date/time and choose Fasting, Pre-meal, Post-meal (2h), or Check.",
      "Enter your mg/dL meter reading.",
      "Optionally mark any related medicine and tap SAVE.",
      "Use the droplet filter in Records to adjust any earlier entry."
    ]
  },
  {
    id: "measurements-bp", chapterId: "measurements", number: "5.4", icon: "ph-heartbeat",
    title: "Blood Pressure & Pulse",
    path: "Measurements › BLOOD PRESSURE",
    benefit: "Store systolic, diastolic, and pulse together with your doctor's home target right in view—even across multiple readings a day.",
    steps: [
      "Open Measurements › BLOOD PRESSURE.",
      "Verify measurement date and time.",
      "Enter SYSTOLIC, DIASTOLIC, and PULSE as shown on your cuff.",
      "Reference your personal home blood pressure target if saved in My Profile.",
      "Tap SAVE to store the reading."
    ]
  },
  {
    id: "measurements-symptoms", chapterId: "measurements", number: "5.5", icon: "ph-smiley-nervous",
    title: "Symptoms & Symptom Medicines",
    path: "Measurements › SYMPTOMS · SYMPTOM MEDICINES",
    benefit: "Capture headaches, sweating, shakiness, fatigue, or custom symptoms with severity and timing to spot patterns beside meals or medicines.",
    steps: [
      "Open Measurements › SYMPTOMS (or Home › Symptoms +).",
      "Select one or more ready symptoms or tap + Add to write your own.",
      "Choose Mild, Moderate, or Severe in the severity prompt.",
      "Optionally mark any relief medicine under SYMPTOM MEDICINES and tap SAVE."
    ]
  },
  {
    id: "measurements-medication", chapterId: "measurements", number: "5.6", icon: "ph-pill",
    title: "Vitamin/Medicine Cards, Counters & Pen Sub-Menu",
    path: "Measurements › VITAMINS/MEDICINES",
    benefit: "Log daily doses silently in one tap with zero distracting pop-up banners—each card lights up with an updated counter while edit and undo tools stay tucked neatly behind the pencil button.",
    steps: [
      "Open Measurements › VITAMINS/MEDICINES and tap ADD MEDICINE to define a new product.",
      "Fill in name, type, color, strength, dose, frequency, timing (Once daily, With meal, Before/After meal, Pre-activity, Evening/Night, or As needed), optional daily target, and visible modules, then tap SAVE.",
      "Tap a card once to log intake—it switches to active style and updates its right-hand counter immediately.",
      "Tap the pencil icon on the right to open the action bar: undo (↻), edit, reminder, or delete."
    ]
  },
  {
    id: "measurements-reminders", chapterId: "measurements", number: "5.7", icon: "ph-bell-ringing",
    title: "Smart Reminders",
    path: "Top Bar › Bell Icon (SMART REMINDERS)",
    benefit: "Keep medicine alarms, workout schedules, weight/waist countdowns, and personal reminders in one calm place—with easy export to your phone calendar.",
    steps: [
      "Tap the top-right bell icon to open SMART REMINDERS.",
      "Expand Create new reminder, enter the title, and choose One-time or Repeating.",
      "Pick date/time or repeating weekdays (Mon–Sun) and tap Save.",
      "Toggle ON / OFF on any reminder card or edit/delete it anytime.",
      "Tap Export to Calendar and open the downloaded file in your phone's calendar app."
    ]
  },
  {
    id: "records-history", chapterId: "records", number: "6.1", icon: "ph-list-dashes",
    title: "Records, Date Ranges & Module Filters",
    path: "Records › RECORDS (History)",
    benefit: "Browse every past day in clean chronological order and combine multiple module icons to focus instantly on the exact measurements you want to compare.",
    steps: [
      "Open the Records tab and choose 7 Days, 15 Days, 30 Days, or All.",
      "Toggle one or more module filter icons (sleep, water, blood pressure, food, weight/waist, activity, symptoms, medicines).",
      "Tap any date heading to open that day's cards.",
      "Use the edit icon to update an entry or the trash icon to delete it."
    ]
  },
  {
    id: "records-notes", chapterId: "records", number: "6.2", icon: "ph-note-pencil",
    title: "My Notes",
    path: "Records › My Notes › Add Note",
    benefit: "Keep doctor questions and daily observations right alongside your health records—and optionally turn any note into a timed or pinned on-screen notification.",
    steps: [
      "Open My Notes inside Records and tap Add Note.",
      "Write your note in Your note.",
      "Optionally check Show as notification, pick date/time, and select Timed or Continuous.",
      "Tap Save note; edit or delete saved notes anytime."
    ]
  },
  {
    id: "records-charts", chapterId: "records", number: "6.3", icon: "ph-chart-line-up",
    title: "Summary & Reports — Tracking Charts and Data",
    path: "Records › Summary & Reports › Tracking Charts",
    benefit: "Watch how your blood sugar, blood pressure, weight, sleep, and habits evolve across weeks and months with clear trend charts, summary statistics, and period comparisons.",
    steps: [
      "In Records, expand Summary & Reports and tap Tracking Charts.",
      "Set Start and End dates or tap quick 7 DAYS, 30 DAYS, or 90 DAYS buttons.",
      "Review average, median, min–max, and count tables on each card (tap ⓘ for chart help).",
      "Toggle SHOW DATA / HIDE DATA at the bottom right of any card to reveal or hide dated tables.",
      "Save with DOWNLOAD HTML, print/save PDF with PRINT / PDF, or optionally use Optional external sharing."
    ]
  },
  {
    id: "records-story-builder", chapterId: "records", number: "6.4", icon: "ph-file-text",
    title: "Create Patient History",
    path: "Records › Summary & Reports › Create Patient History",
    benefit: "Walk into every doctor appointment with a crisp, well-structured summary of your profile, medicines, lab documents, and tracked readings—ordered exactly the way you want.",
    steps: [
      "Open Records › Summary & Reports › Create Patient History.",
      "Write any new concerns or questions in Patient history - New concerns.",
      "Check or uncheck the sections and lab records you want included.",
      "Drag cards by their left dotted handle to arrange the exact report order.",
      "Expand any section to review or edit rows right there via the orange pencil icon (auto-calculated rows show a red-slashed disabled pencil).",
      "Choose Layout (A4 / PDF or Mobile) and Style (Black & white or Color) under SETTINGS, then tap PREVIEW."
    ]
  },
  {
    id: "records-story-preview", chapterId: "records", number: "6.5", icon: "ph-printer",
    title: "Patient History Preview, Final Edits & Export",
    path: "Create Patient History › PREVIEW › PATIENT HISTORY",
    benefit: "Inspect your final report exactly as your clinician will see it, make instant last-second fixes right inside the preview, and export a spotless, pen-free PDF.",
    steps: [
      "Review every section, order, medicine list, lab record, and summary table in PATIENT HISTORY.",
      "Tap any row's orange pencil icon for an instant last-minute edit—saving updates both the preview and the rest of the app immediately.",
      "Tap PRINT / SAVE PDF to print or save through your device print dialog.",
      "Tap the orange DOWNLOAD PDF button to download a clean document with all edit icons automatically removed.",
      "Tap × at the top right when finished."
    ]
  }
];
