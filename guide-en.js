const APP_GUIDE_EN = [
  {
    "id": "start",
    "icon": "ph-house",
    "color": "text-amber-300",
    "title": "Getting started and the home screen",
    "desc": "Create your profile, then use your chosen trackers from Home.",
    "features": [
      "Create your profile, then use your chosen trackers from Home."
    ],
    "scenarios": [
      "Complete Basic details on first use. Return through Menu → My profile whenever needed.",
      "Use the bottom icons to switch between Home, Food/Activity, Measurements and Records.",
      "Tap a Home tracker row to view that day’s details; use + to start a new entry.",
      "For example, use + on Water to record a drink, then check the daily total in the same row.",
      "Close windows with × at the top right. Cancel leaves the current entry form."
    ],
    "tips": [],
    "example": [
      "ph-house::Home",
      "ph-drop::Water",
      "ph-plus::New entry",
      "ph-list-dashes::Records"
    ]
  },
  {
    "id": "profile",
    "icon": "ph-user",
    "color": "text-amber-300",
    "title": "My profile: basic details and tracking preferences",
    "desc": "Manage your details, enabled trackers and personal tracking goals in one place.",
    "features": [
      "Manage your details, enabled trackers and personal tracking goals in one place."
    ],
    "scenarios": [
      "Open Menu → My profile → Basic details. Enter name, date of birth, sex, height, weight and waist.",
      "Hold a numeric field briefly to open the wheel picker. An estimated body-fat value appears when the required profile details are available.",
      "Enable the trackers you want under tracking preferences. Adjust movement, sport, sleep and food preferences in their own sections.",
      "A ✓ marks an answered field; a red number identifies sections with unanswered fields. Expand the heading to find them.",
      "Edits are saved automatically; check the save status. You can also finish with SAVE.",
      "The warning icon beside SAVE opens profile help. Update only the relevant section when your details change."
    ],
    "tips": [],
    "example": [
      "ph-user::My profile",
      "ph-identification-card::Basic details",
      "ph-check::Answered",
      "ph-floppy-disk::SAVE"
    ]
  },
  {
    "id": "clinical",
    "icon": "ph-first-aid-kit",
    "color": "text-amber-300",
    "title": "Health details and clinical profile",
    "desc": "Keep health history in separate, named records for each person and event.",
    "features": [
      "Keep health history in separate, named records for each person and event."
    ],
    "scenarios": [
      "Open My profile → Health details. Choose conditions, allergies, surgery, family history, daily life, tests, devices or vaccines.",
      "Related follow-up questions appear indented below the answer. Link a saved product when a question asks about medication.",
      "Lists put Add my own first and sort ready-made choices alphabetically. Enter your own name if needed.",
      "For allergies, enter the trigger, reactions and approximate time. Several reactions can belong to one record.",
      "For a procedure, attach multiple lasting effects and implants to that same event.",
      "Create separate entries for mother and father, with each person’s conditions in their own card.",
      "Saved cards use the entered name. Their trash icon removes that record. The summary at the bottom presents your answers as a structured report."
    ],
    "tips": [],
    "example": [
      "ph-user::Mother",
      "ph-list-checks::Mother’s conditions",
      "ph-user::Father",
      "ph-list-checks::Father’s conditions"
    ]
  },
  {
    "id": "tracking",
    "icon": "ph-toggle-right",
    "color": "text-amber-300",
    "title": "Enabling, pausing and arranging trackers",
    "desc": "Choose visible modules and keep past entries when you pause a tracker.",
    "features": [
      "Choose visible modules and keep past entries when you pause a tracker."
    ],
    "scenarios": [
      "Open a tracker’s daily details and change its TRACKING ACTIVE / INACTIVE tab.",
      "An inactive tracker leaves the Home daily view. Its historical entries remain accessible in Records.",
      "Open the Inactive trackers tab above the bottom navigation. Tap a coloured module icon to enable it again.",
      "You can also manage the same choices in My profile → Tracking preferences.",
      "Hold a sortable card’s dotted handle, drag and release in the desired position. Start on the handle rather than on an input field."
    ],
    "tips": [],
    "example": [
      "ph-toggle-right::TRACKING ACTIVE",
      "ph-toggle-left::TRACKING INACTIVE",
      "ph-squares-four::Inactive trackers"
    ]
  },
  {
    "id": "input",
    "icon": "ph-hand-swipe-up",
    "color": "text-amber-300",
    "title": "Entering numbers, dates and times",
    "desc": "Use wheel pickers to select values without typing.",
    "features": [
      "Use wheel pickers to select values without typing."
    ],
    "scenarios": [
      "Hold a supported field briefly to open its number, date or time picker. The short delay helps avoid accidental opening while scrolling.",
      "Drag a digit or time column up or down. On a computer you can also use the mouse wheel over that column.",
      "Check the combined value above. DIGIT and DECIMAL allow one extra level where supported; pressing again returns to the base format.",
      "CLEAR empties the value; CANCEL keeps the previous value; APPLY transfers your selection to the field.",
      "For an activity duration, choose hours and minutes, apply, then save the activity itself."
    ],
    "tips": [],
    "example": [
      "ph-hand-swipe-up::Scroll",
      "ph-eraser::CLEAR",
      "ph-x::CANCEL",
      "ph-check::APPLY"
    ]
  },
  {
    "id": "water",
    "icon": "ph-drop",
    "color": "text-amber-300",
    "title": "Water tracking",
    "desc": "Record drinks and review your daily water total and target bar.",
    "features": [
      "Record drinks and review your daily water total and target bar."
    ],
    "scenarios": [
      "Tap + on the WATER row on Home.",
      "Choose the amount in ml and save. Record separate drinks throughout the day.",
      "Tap the WATER row to see today’s entries and total. The progress bar compares the recorded amount with your personal target.",
      "Change the target in the water and calorie settings in My profile.",
      "To correct an amount or an older entry, open Records, enable the water filter and edit or delete the entry."
    ],
    "tips": [],
    "example": [
      "ph-drop::WATER",
      "ph-plus::Add amount",
      "ph-chart-bar::Daily total"
    ]
  },
  {
    "id": "nutrition",
    "icon": "ph-carrot",
    "color": "text-amber-300",
    "title": "Food selection and meal records",
    "desc": "Select foods, enter quantities and save a meal.",
    "features": [
      "Select foods, enter quantities and save a meal."
    ],
    "scenarios": [
      "Open Food/Activity → Select / search foods. Type a food name in the search box.",
      "Select a food and enter its quantity using the available unit. Add several foods to one meal.",
      "Review the selected foods and amounts, then choose SAVE MEAL.",
      "The Home calorie row shows recorded food energy for the day. Find meal details and earlier entries in Records.",
      "Foods matching your profile’s avoided-food choices show an avoidance badge. Its example also appears in the profile heading.",
      "If needed, select products taken with the meal in the meal medicines area and use its save action."
    ],
    "tips": [],
    "example": [
      "ph-magnifying-glass::Search food",
      "ph-carrot::Food and amount",
      "ph-floppy-disk::SAVE MEAL"
    ]
  },
  {
    "id": "food-lists",
    "icon": "ph-globe",
    "color": "text-amber-300",
    "title": "Cuisines, diets and your own foods",
    "desc": "Choose active lists, manage search results and add your own foods.",
    "features": [
      "Choose active lists, manage search results and add your own foods."
    ],
    "scenarios": [
      "Tap the TR, DASH or AKD badges, or the information icon above food search. The panel lists abbreviations and full names.",
      "Use list checkboxes to enable or disable them. Disabled badges stay visible while their foods leave the selection pool.",
      "For example, keep only TR enabled for Turkish cuisine, or enable several lists for a wider search.",
      "In the add-food area, enter a name, unit and available energy/nutrient details. Check the quantity those values describe.",
      "Find your saved food by name in search and add it to later meals."
    ],
    "tips": [],
    "example": [
      "ph-globe::TR",
      "ph-list-checks::DASH",
      "ph-check-square::Active list",
      "ph-plus::Your own food"
    ]
  },
  {
    "id": "wizard",
    "icon": "ph-sparkle",
    "color": "text-amber-300",
    "title": "Food wizard and adding lists",
    "desc": "Prepare a prompt for a cuisine and diet preference, then bring the response back.",
    "features": [
      "Prepare a prompt for a cuisine and diet preference, then bring the response back."
    ],
    "scenarios": [
      "Open the Food wizard. In Cuisine → Select, choose a listed cuisine or Write my own.",
      "Choose a diet preference. Use this flow for a new list rather than one already available in the app.",
      "Complete the other choices, select an AI service and press COPY PROMPT AND OPEN AI.",
      "Paste the prompt into the service’s chat and submit it. Copy its response back into the app’s response field.",
      "Use the offered add/save action, then confirm the new list is active in the loaded-lists panel.",
      "If a new tab does not open on mobile, copy the displayed prompt and use Open AI separately. The USAGE tab opens detailed help."
    ],
    "tips": [],
    "example": [
      "ph-globe::Choose cuisine",
      "ph-copy::Copy prompt",
      "ph-sparkle::Open AI",
      "ph-clipboard-text::Paste response"
    ]
  },
  {
    "id": "activity",
    "icon": "ph-person-simple-run",
    "color": "text-amber-300",
    "title": "Activity: selection, duration, pace and saving",
    "desc": "Use sports and household activities, or link your own name to a similar type.",
    "features": [
      "Use sports and household activities, or link your own name to a similar type."
    ],
    "scenarios": [
      "Open Food/Activity → Activity. Use Add activity beside the selection heading to create an option.",
      "As you type a name, review matching suggestions. Select the relevant option and its detailed subtype where available.",
      "If the name does not match, saving reveals Which activity is it similar to? Choose from the dropdown while keeping your own name.",
      "Select the activity card and use the wheel to enter duration. Where supported, choose Light, Moderate or High pace.",
      "Mark perceived effort as Easy, Moderate or Hard. The energy box shows an estimate; its information/warning icon explains the calculation or missing inputs.",
      "Save the activity. The Home row opens the daily view; Records provides detailed history.",
      "Remove a saved activity option using its trash icon or a long press. To delete a historical session, use its individual record in Records."
    ],
    "tips": [],
    "example": [
      "ph-person-simple-run::Select activity",
      "ph-timer::Duration",
      "ph-gauge::Pace",
      "ph-floppy-disk::Save"
    ]
  },
  {
    "id": "body",
    "icon": "ph-scales",
    "color": "text-amber-300",
    "title": "Weight, waist and estimated body fat",
    "desc": "Save dated measurements and compare them with the initial profile values.",
    "features": [
      "Save dated measurements and compare them with the initial profile values."
    ],
    "scenarios": [
      "Open WEIGHT/WAIST in Food/Activity, or use + on its Home row.",
      "Check date and time, then enter weight and waist. Estimated body fat appears when the required profile details are available.",
      "Add an optional note. SAVE MEASUREMENT stores the entry; CANCEL leaves the form.",
      "The card at the bottom retains the first profile measurements as a separate baseline.",
      "Home separates the values with /. Tap the row for that day’s measurement details.",
      "Edit and delete using Records → scales filter. Review weight, waist and estimated fat in charts and reports.",
      "Weekly weight and monthly waist reminders start enabled. A new measurement resets its corresponding schedule; turn them off in Smart reminders if desired."
    ],
    "tips": [],
    "example": [
      "ph-scales::Weight",
      "ph-ruler::Waist",
      "ph-percent::Fat estimate",
      "ph-floppy-disk::SAVE MEASUREMENT"
    ]
  },
  {
    "id": "sleep",
    "icon": "ph-moon-stars",
    "color": "text-amber-300",
    "title": "Starting and finishing a sleep entry",
    "desc": "Record sleep times and add sleep-related observations after finishing.",
    "features": [
      "Record sleep times and add sleep-related observations after finishing."
    ],
    "scenarios": [
      "Enable sleep tracking in your profile and enter usual bed/wake times if relevant.",
      "Use + on the Home SLEEP row or open sleep in Measurements.",
      "Choose START SLEEP ENTRY. The Home row indicates an ongoing entry.",
      "On waking, choose FINISH SLEEP ENTRY. Observation icons appear at this point; select those that apply and complete the offered finish action.",
      "The sleep details timeline shows the last three entries, with durations inside bars and observations as icons.",
      "Home summarises the latest entry. Use the moon filter in Records for earlier sleep entries."
    ],
    "tips": [],
    "example": [
      "ph-moon-stars::START SLEEP ENTRY",
      "ph-check::FINISH SLEEP ENTRY",
      "ph-eye::Add observations"
    ]
  },
  {
    "id": "glucose",
    "icon": "ph-drop",
    "color": "text-amber-300",
    "title": "Blood glucose entries",
    "desc": "Store a device reading with its time and measurement context.",
    "features": [
      "Store a device reading with its time and measurement context."
    ],
    "scenarios": [
      "Open Measurements → Blood glucose or use + on its Home row.",
      "Check date/time and choose fasting, before meal, after meal or check, matching the reading.",
      "Enter the mg/dL value shown by your device and save.",
      "Where medicine entry is offered, select and save the product separately; the reading and product intake are different records.",
      "Correct a value or context through the glucose filter in Records.",
      "Tracking charts and data separates contexts with distinct lines and legends. Show data opens the dated readings table."
    ],
    "tips": [],
    "example": [
      "ph-drop::Choose context",
      "ph-numpad::mg/dL",
      "ph-floppy-disk::Save reading"
    ]
  },
  {
    "id": "bp",
    "icon": "ph-heartbeat",
    "color": "text-amber-300",
    "title": "Blood pressure and pulse",
    "desc": "Keep systolic, diastolic and pulse values together in one entry.",
    "features": [
      "Keep systolic, diastolic and pulse values together in one entry."
    ],
    "scenarios": [
      "Open Measurements → Blood pressure or use the corresponding Home +.",
      "Set date/time. Enter the device’s systolic, diastolic and, if available, pulse values.",
      "Save and check the day’s details from the Home blood-pressure row.",
      "You can record repeated measurements as separate dated entries.",
      "Use the heart filter in Records for history. Charts show systolic/diastolic series and a separate pulse chart."
    ],
    "tips": [],
    "example": [
      "ph-heartbeat::Systolic / Diastolic",
      "ph-heart::Pulse",
      "ph-floppy-disk::Save"
    ]
  },
  {
    "id": "symptoms",
    "icon": "ph-smiley-sad",
    "color": "text-amber-300",
    "title": "Symptoms and how you feel",
    "desc": "Record symptoms, available severity choices and when they occurred.",
    "features": [
      "Record symptoms, available severity choices and when they occurred."
    ],
    "scenarios": [
      "Use + on the Home Symptom row or open its entry section.",
      "Select one or several symptoms. Use Add symptom to enter a missing name.",
      "Choose an available severity level, check date/time and save.",
      "Home summarises the day’s symptoms; tap the row for details.",
      "Use the symptom filter in Records to correct past entries and charts to review recorded frequency."
    ],
    "tips": [],
    "example": [
      "ph-smiley-sad::Select symptom",
      "ph-list-checks::Severity",
      "ph-floppy-disk::Save"
    ]
  },
  {
    "id": "medication",
    "icon": "ph-pill",
    "color": "text-amber-300",
    "title": "Vitamin/Medicine: product details and intake entries",
    "desc": "Define a product first, then separately record when you took it.",
    "features": [
      "Define a product first, then separately record when you took it."
    ],
    "scenarios": [
      "In Vitamin/Medicine choose Add medication. Enter name, strength, amount per intake, frequency and times in one window.",
      "Choose the measurement modules where it should appear and save. Products added in the profile share the same product list.",
      "The bell opens reminder setup with the product name; check its time and repeat settings.",
      "Select a product you actually took and choose SAVE MEDICINE. Defining a product and recording an intake are separate actions.",
      "Home shows taken products in the medicine colour; tap the row for daily details.",
      "Remove a defined product using its trash icon or a long press. Find historical intake records with the medicine filter in Records."
    ],
    "tips": [],
    "example": [
      "ph-plus::Add medication",
      "ph-pill::Define product",
      "ph-bell::Reminder",
      "ph-check::Record intake"
    ]
  },
  {
    "id": "assistant",
    "icon": "ph-bell-ringing",
    "color": "text-amber-300",
    "title": "Smart reminders and notes",
    "desc": "Create reminders, switch existing ones on or off, and keep notes.",
    "features": [
      "Create reminders, switch existing ones on or off, and keep notes."
    ],
    "scenarios": [
      "Open Smart reminders using the bell at the top. Its reminder menu starts expanded.",
      "Use Add reminder to choose a label, time and available repeat days. For a one-time reminder, select date and time.",
      "Starting from a module bell can prefill a product or saved activity name; select it without retyping.",
      "Switch a reminder with OPEN/CLOSED. Use editing or trash icons where offered.",
      "Weekly weight and monthly waist reminders are ready-made. Each new measurement resets only its own schedule, preserving a disabled preference.",
      "Use Add note for personal notes. To export to calendar, open the downloaded file in your calendar and complete its import."
    ],
    "tips": [],
    "example": [
      "ph-bell-ringing::Add reminder",
      "ph-toggle-right::ON",
      "ph-note::Add note",
      "ph-calendar::Export to calendar"
    ]
  },
  {
    "id": "records",
    "icon": "ph-list-dashes",
    "color": "text-amber-300",
    "title": "Records: searching, filtering and corrections",
    "desc": "Review all dates in one place and filter by module icon.",
    "features": [
      "Review all dates in one place and filter by module icon."
    ],
    "scenarios": [
      "Open Records from the bottom navigation and choose a day or available period.",
      "Use the two-row icon filters for sleep, water, pressure, food, body measurements, activity, symptoms and medicine.",
      "Select several filters together. Active filters have a brighter border and selection mark.",
      "Expand a date to see its cards. A colour stripe and corner tab identify each record type.",
      "Use edit to change an entry or trash to remove that entry. Check the card you are acting on.",
      "For example, enable only scales and moon to review body measurements alongside sleep."
    ],
    "tips": [],
    "example": [
      "ph-funnel::Filters",
      "ph-scales::Weight/Waist",
      "ph-moon-stars::Sleep",
      "ph-pencil::Edit",
      "ph-trash::Delete"
    ]
  },
  {
    "id": "reports",
    "icon": "ph-chart-line-up",
    "color": "text-amber-300",
    "title": "Tracking charts and data",
    "desc": "Explore charts, statistics and expandable dated data tables.",
    "features": [
      "Explore charts, statistics and expandable dated data tables."
    ],
    "scenarios": [
      "Open Records → Summary and Reports → Tracking charts.",
      "Each card represents a tracking topic. Its compact table shows available series means, medians, ranges and n (measurement count).",
      "Use legend colours, line patterns and markers to distinguish series, such as before-meal and after-meal glucose.",
      "SHOW DATA at the lower right opens dated readings. HIDE DATA closes them.",
      "Open the data for cards whose detailed tables you want in the output. HTML and PDF preserve these choices.",
      "Use DOWNLOAD HTML or PRINT / PDF. Toggle controls are excluded from output; each HTML chart occupies its own full-width row.",
      "The heading information icon explains the charts. Review missing dates together with gaps in the series."
    ],
    "tips": [],
    "example": [
      "ph-chart-line-up::Chart",
      "ph-table::Statistics",
      "ph-toggle-right::SHOW DATA",
      "ph-download::HTML"
    ]
  },
  {
    "id": "history",
    "icon": "ph-file-text",
    "color": "text-amber-300",
    "title": "Creating and arranging a patient history",
    "desc": "Choose profile and tracking information for a report you can take to an appointment.",
    "features": [
      "Choose profile and tracking information for a report you can take to an appointment."
    ],
    "scenarios": [
      "Choose Records → Summary and Reports → Create patient history. All sections start collapsed.",
      "Write what you want to share in Patient history – New complaints.",
      "Check the boxes beside Basic details, Health details, Vitamins and medicines and tracking sections to include them; uncheck unwanted ones.",
      "Expand a heading to inspect its report-style card preview. Expanding a heading and selecting its checkbox are separate actions.",
      "Hold the dotted handle on the left and drag. Cards move to make room and the list scrolls near an edge. Release at the desired position.",
      "Choose available layout and appearance options in Settings at the bottom, then PREVIEW REPORT.",
      "Review the name, section order, included information and tables. Return to adjust your choices if needed."
    ],
    "tips": [],
    "example": [
      "ph-check-square::Choose sections",
      "ph-dots-six-vertical::Drag to reorder",
      "ph-gear::Settings",
      "ph-eye::PREVIEW REPORT"
    ]
  },
  {
    "id": "print",
    "icon": "ph-printer",
    "color": "text-amber-300",
    "title": "HTML, printing and PDF options",
    "desc": "Preview a report, keep an HTML file or create a PDF through printing.",
    "features": [
      "Preview a report, keep an HTML file or create a PDF through printing."
    ],
    "scenarios": [
      "After preparing charts or a patient history, open the output preview.",
      "Choose the offered mobile or A4 layout and monochrome or colour appearance.",
      "PRINT / PDF opens your device’s print interface. Select Save as PDF if available, then check paper size and orientation.",
      "Line patterns and point markers help distinguish monochrome series. Check that tables and charts fit the page.",
      "DOWNLOAD HTML creates a browser-readable file. Open it and review selected personal information and tables before sharing.",
      "For a short history choose basic details, health history and medicines; add charts and dated tables for a detailed follow-up."
    ],
    "tips": [],
    "example": [
      "ph-eye::Preview",
      "ph-file-html::Download HTML",
      "ph-printer::Print",
      "ph-file-pdf::Save PDF"
    ]
  },
  {
    "id": "settings-data",
    "icon": "ph-database",
    "color": "text-amber-300",
    "title": "Backup, restore and changing devices",
    "desc": "Keep a JSON backup and restore your records into another installation.",
    "features": [
      "Keep a JSON backup and restore your records into another installation."
    ],
    "scenarios": [
      "Use Menu → Settings and Data → Save backup to download JSON. Store it safely with a dated name.",
      "Take a fresh backup before changing phones, clearing browser data or importing another dataset.",
      "Choose Import backup and select your own JSON file. It restores records, profile and other supported settings present in that file.",
      "Import replaces current entries rather than merging them. Back up the current state first.",
      "On the new device, check the profile name, latest records, products and reminders after importing.",
      "HTML/PDF are for viewing and sharing; JSON is for restoring the app. A different browser or app address may have a separate storage area."
    ],
    "tips": [],
    "example": [
      "ph-download::Save backup",
      "ph-file-code::JSON file",
      "ph-upload::Import backup"
    ]
  },
  {
    "id": "sharing",
    "icon": "ph-share-network",
    "color": "text-amber-300",
    "title": "Choosing text to share",
    "desc": "Review the scope and contents of a record summary before sending it elsewhere.",
    "features": [
      "Review the scope and contents of a record summary before sending it elsewhere."
    ],
    "scenarios": [
      "Open the report/text sharing action in the menu. Review scope checkboxes such as measurements, daily entries and profile.",
      "Select what to include. Choose profile explicitly if needed, then review the updated preview.",
      "Copy the text to your clipboard and paste it yourself into the desired message, document or external service.",
      "If opening an AI service, send only the text you have reviewed.",
      "Use Create patient history for formatted print output and a JSON backup for restoring the app."
    ],
    "tips": [],
    "example": [
      "ph-check-square::Choose scope",
      "ph-eye::Review text",
      "ph-copy::Copy",
      "ph-share-network::Share yourself"
    ]
  },
  {
    "id": "warnings",
    "icon": "ph-warning",
    "color": "text-amber-300",
    "title": "Warnings and unsupported operations",
    "desc": "Review limitations of estimates, reminders, local storage and external services here.",
    "features": [
      "Review limitations of estimates, reminders, local storage and external services here."
    ],
    "scenarios": [
      "The app records and presents personal entries. It does not diagnose, select treatments, change medicines/doses or assess emergencies; a report does not replace clinical review.",
      "You enter device readings yourself. Automatic device measurement/import and continuous background health monitoring are not standard features of this web version.",
      "MET energy and RFM body fat are estimates. Missing inputs may prevent calculation. They are not device measurements, laboratory results or exact personal energy/fat measurements.",
      "Stored targets are personal choices. A blank day is not a zero measurement. Co-occurring chart changes are not an app conclusion about causation or recovery.",
      "Web reminders appear while the app is open or when reopened. Phone notifications while closed are not guaranteed. Calendar export requires importing the file into a calendar app.",
      "Data stays in the local storage for the browser and address used; it does not automatically sync between devices. Clearing storage, ending private browsing or changing address can affect access.",
      "Import replaces current records. Keep your previous backup separately. Exported PDF/HTML can contain selected personal health information.",
      "AI and other services open externally; submitted text is subject to their terms. Review responses before importing. Food badges cannot guarantee detection of every ingredient or allergen.",
      "PDF saving, new tabs, clipboard and web installation depend on the device/browser. Some features may be restricted on local HTTP compared with HTTPS."
    ],
    "tips": [],
    "example": [
      "ph-info::Estimates",
      "ph-bell::Web reminders",
      "ph-lock-key::Local storage",
      "ph-warning::External services"
    ]
  }
];
