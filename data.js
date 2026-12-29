// Site settings, categories, events and quiz questions.
// Businesses are managed from admin.html once "api" below is filled in.

const SITE = {
  name: "Y Pages",
  email: "zellist.ca@gmail.com", // new listing requests are addressed here
  api: "https://script.google.com/macros/s/AKfycbysakARtJDaAnZOeoP8vrKmB8Pyrfu362Cpq7u_B1HPDcOVt-4XzEMU4KWR3h7Z-2uc/exec",                    // paste your Google Apps Script web app link here (see README)
  sampleData: false            // set to false when you go live: hides the sample note
};

// icon: home, food, basket, plane, tooth, coins, scale, tools
const CATEGORIES = [
  { id: "realtors",    name: "Realtors",         icon: "home" },
  { id: "restaurants", name: "Restaurants",      icon: "food" },
  { id: "grocery",     name: "Grocery stores",   icon: "basket" },
  { id: "immigration", name: "Immigration help", icon: "plane" },
  { id: "dental",      name: "Dental clinics",   icon: "tooth" },
  { id: "tax",         name: "Tax and accounts", icon: "coins" },
  { id: "legal",       name: "Lawyers",          icon: "scale" },
  { id: "renovation",  name: "Renovation",       icon: "tools" }
];

// Samples, shown only while "api" is empty.
// Optional extras: website: "https://...", whatsapp: "16045550100", featured: true
const LISTINGS = [
  { name: "Sample Homes Realty",      category: "realtors",    city: "Abbotsford, BC",  phone: "604-555-0101", about: "Buying, selling and first-home advice in the Fraser Valley.", featured: true },
  { name: "Sample Backwater Kitchen", category: "restaurants", city: "Surrey, BC",      phone: "604-555-0102", about: "Meals, porotta and beef fry, with sadya on order.", featured: true },
  { name: "Sample Spice Store",       category: "grocery",     city: "Surrey, BC",      phone: "604-555-0103", about: "Matta rice, banana chips, frozen fish and fresh curry leaves." },
  { name: "Sample Visa Services",     category: "immigration", city: "Vancouver, BC",   phone: "604-555-0104", about: "Study permits, work permits and permanent residence files." },
  { name: "Sample Smile Dental",      category: "dental",      city: "Mississauga, ON", phone: "905-555-0105", about: "Family dentistry with evening appointments." },
  { name: "Sample Ledger Tax",        category: "tax",         city: "Brampton, ON",    phone: "905-555-0106", about: "Personal returns, GST filing and small-business books." },
  { name: "Sample Law Office",        category: "legal",       city: "Toronto, ON",     phone: "416-555-0107", about: "Real estate closings, wills and family law." },
  { name: "Sample Reno Crew",         category: "renovation",  city: "Calgary, AB",     phone: "403-555-0108", about: "Basements, kitchens, flooring and painting." },
  { name: "Sample Thattukada",        category: "restaurants", city: "Toronto, ON",     phone: "416-555-0109", about: "Late-night dosa, omelette and strong tea." },
  { name: "Sample Prairie Realty",    category: "realtors",    city: "Edmonton, AB",    phone: "780-555-0110", about: "Homes and rental properties around Edmonton." },
  { name: "Sample Kada",              category: "grocery",     city: "Edmonton, AB",    phone: "780-555-0111", about: "Kerala groceries, pickles and weekend fresh fish." },
  { name: "Sample Handy Works",       category: "renovation",  city: "Abbotsford, BC",  phone: "604-555-0112", about: "Repairs, drywall and small bathroom jobs." }
];

// Dates are YYYY-MM-DD. Past events disappear on their own.
// Optional extra: link: "https://..."
const EVENTS = [
  { date: "2027-01-16", name: "Sample New Year Gathering", place: "Surrey, BC" },
  { date: "2027-02-13", name: "Sample Music Night",        place: "Toronto, ON" },
  { date: "2027-04-17", name: "Sample Vishu Celebration",  place: "Calgary, AB" }
];

// answer is the position of the correct option, counting from 0.
const QUIZ = [
  { q: "When was the state of Kerala formed?", options: ["15 August 1947", "26 January 1950", "1 November 1956", "1 May 1960"], answer: 2 },
  { q: "Which flower is most closely tied to Vishu?", options: ["Kanikonna", "Lotus", "Jasmine", "Hibiscus"], answer: 0 },
  { q: "Where is the Nehru Trophy Boat Race held?", options: ["Ashtamudi Lake", "Punnamada Lake", "Sasthamkotta Lake", "Periyar Lake"], answer: 1 },
  { q: "Which is the longest river in Kerala?", options: ["Pamba", "Chaliyar", "Bharathapuzha", "Periyar"], answer: 3 },
  { q: "What was the first Malayalam feature film?", options: ["Balan", "Vigathakumaran", "Chemmeen", "Neelakuyil"], answer: 1 },
  { q: "What is a sadya traditionally served on?", options: ["A brass plate", "A clay dish", "A banana leaf", "A teak board"], answer: 2 }
];
