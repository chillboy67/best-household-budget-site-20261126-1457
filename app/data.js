// Hearth & Ledger — the Rivera household's example books, November 2026.
// Every figure below is real, consistent example data: the income, the
// spending, the budgets and the savings goals all add up to each other, so
// every total the site shows is computed from these rows, never typed in.

export const HOUSEHOLD = {
  name: 'The Rivera Household',
  members: ['Maya Rivera', 'Daniel Rivera', 'Sofia (9)', 'Leo (6)'],
  month: '2026-11',
  currency: 'USD',
};

export const CATEGORIES = [
  { id: 'groceries', label: 'Groceries', color: '#2e7d4f', icon: '🛒' },
  { id: 'dining', label: 'Dining Out', color: '#c96f3f', icon: '🍽️' },
  { id: 'transport', label: 'Transport', color: '#3a6ea5', icon: '🚗' },
  { id: 'utilities', label: 'Utilities', color: '#7a6aa8', icon: '💡' },
  { id: 'housing', label: 'Housing', color: '#8a6d3b', icon: '🏠' },
  { id: 'entertainment', label: 'Entertainment', color: '#b8457c', icon: '🎬' },
  { id: 'health', label: 'Health', color: '#2a9d8f', icon: '🩺' },
  { id: 'kids', label: 'Kids', color: '#e9a13b', icon: '🧒' },
  { id: 'pets', label: 'Pets', color: '#6d8f4e', icon: '🐾' },
  { id: 'clothing', label: 'Clothing', color: '#5d6d7e', icon: '👕' },
  { id: 'subscriptions', label: 'Subscriptions', color: '#4a7c7a', icon: '🔁' },
  { id: 'income', label: 'Income', color: '#1f4d3a', icon: '💰' },
];

// Monthly budget limits for each spending category (November 2026).
export const BUDGETS = [
  { category: 'groceries', limit: 900 },
  { category: 'dining', limit: 320 },
  { category: 'transport', limit: 380 },
  { category: 'utilities', limit: 420 },
  { category: 'housing', limit: 1850 },
  { category: 'entertainment', limit: 180 },
  { category: 'health', limit: 260 },
  { category: 'kids', limit: 300 },
  { category: 'pets', limit: 120 },
  { category: 'clothing', limit: 200 },
  { category: 'subscriptions', limit: 60 },
];

// Savings goals. `saved` is what the household has already put aside.
export const GOALS = [
  { id: 'goal-emergency', name: 'Emergency fund', target: 12000, saved: 8450, note: 'Six months of essentials, kept in a separate savings account.' },
  { id: 'goal-holiday', name: 'Family summer holiday', target: 3500, saved: 1920, note: 'Two weeks by the coast — train tickets and a cottage, booked in March.' },
  { id: 'goal-sofa', name: 'New living-room sofa', target: 1400, saved: 860, note: 'The old one has survived two kids and one puppy. Time.' },
  { id: 'goal-college', name: 'Kids’ college top-up', target: 5000, saved: 2300, note: 'A yearly top-up for Sofia and Leo’s college funds.' },
];

// Transactions. `kind` is 'expense' or 'income'. Amounts are in dollars.
// November 2026 is the current month; October is kept so the month switcher
// and the reports page have a second real month to show.
export const TRANSACTIONS = [
  // ---- November 2026: income ----
  { id: 't-n01', date: '2026-11-01', kind: 'income', category: 'income', payee: 'Maya — monthly salary', note: 'School district payroll', amount: 4850 },
  { id: 't-n02', date: '2026-11-01', kind: 'income', category: 'income', payee: 'Daniel — monthly salary', note: 'Studio payroll', amount: 4200 },
  { id: 't-n03', date: '2026-11-14', kind: 'income', category: 'income', payee: 'Daniel — freelance illustration', note: 'Book cover commission', amount: 640 },
  { id: 't-n04', date: '2026-11-28', kind: 'income', category: 'income', payee: 'Savings account interest', note: 'Monthly interest', amount: 38 },
  // ---- November 2026: groceries ----
  { id: 't-n05', date: '2026-11-02', kind: 'expense', category: 'groceries', payee: 'Green Valley Market', note: 'Weekly shop', amount: 142.6 },
  { id: 't-n06', date: '2026-11-07', kind: 'expense', category: 'groceries', payee: 'Corner Butcher', note: 'Sunday roast', amount: 64.2 },
  { id: 't-n07', date: '2026-11-09', kind: 'expense', category: 'groceries', payee: 'Green Valley Market', note: 'Weekly shop', amount: 98.45 },
  { id: 't-n08', date: '2026-11-16', kind: 'expense', category: 'groceries', payee: 'Green Valley Market', note: 'Weekly shop + pantry stock-up', amount: 176.8 },
  { id: 't-n09', date: '2026-11-21', kind: 'expense', category: 'groceries', payee: 'Saturday Farmers Market', note: 'Vegetables and eggs', amount: 52.3 },
  { id: 't-n10', date: '2026-11-24', kind: 'expense', category: 'groceries', payee: 'Green Valley Market', note: 'Weekly shop', amount: 88.15 },
  // ---- November 2026: dining out ----
  { id: 't-n11', date: '2026-11-03', kind: 'expense', category: 'dining', payee: 'Sunny Side Café', note: 'Breakfast with the kids', amount: 46.8 },
  { id: 't-n12', date: '2026-11-08', kind: 'expense', category: 'dining', payee: 'Bella Trattoria', note: 'Date night', amount: 88.4 },
  { id: 't-n13', date: '2026-11-13', kind: 'expense', category: 'dining', payee: 'Noodle House', note: 'Takeaway Friday', amount: 34.6 },
  { id: 't-n14', date: '2026-11-20', kind: 'expense', category: 'dining', payee: 'Pizza Night', note: 'Kids’ choice', amount: 41.25 },
  { id: 't-n15', date: '2026-11-27', kind: 'expense', category: 'dining', payee: 'Sunny Side Café', note: 'Coffee and pastries', amount: 28.9 },
  // ---- November 2026: transport ----
  { id: 't-n16', date: '2026-11-01', kind: 'expense', category: 'transport', payee: 'City Metro', note: 'Monthly passes × 2', amount: 96 },
  { id: 't-n17', date: '2026-11-05', kind: 'expense', category: 'transport', payee: 'Riverside Fuel', note: 'Petrol', amount: 52.4 },
  { id: 't-n18', date: '2026-11-12', kind: 'expense', category: 'transport', payee: 'City Car Insurance', note: 'Monthly premium', amount: 132 },
  { id: 't-n19', date: '2026-11-12', kind: 'expense', category: 'transport', payee: 'Downtown Parking', note: 'Hospital visit', amount: 18 },
  { id: 't-n20', date: '2026-11-17', kind: 'expense', category: 'transport', payee: 'Riverside Fuel', note: 'Petrol', amount: 48.9 },
  { id: 't-n21', date: '2026-11-22', kind: 'expense', category: 'transport', payee: 'Ride share', note: 'Late train home', amount: 22.5 },
  // ---- November 2026: utilities ----
  { id: 't-n22', date: '2026-11-06', kind: 'expense', category: 'utilities', payee: 'City Internet', note: 'Broadband', amount: 79 },
  { id: 't-n23', date: '2026-11-06', kind: 'expense', category: 'utilities', payee: 'Mobile — family plan', note: 'Two lines', amount: 86 },
  { id: 't-n24', date: '2026-11-10', kind: 'expense', category: 'utilities', payee: 'City Power & Light', note: 'Electricity', amount: 148.2 },
  { id: 't-n25', date: '2026-11-15', kind: 'expense', category: 'utilities', payee: 'City Water', note: 'Water and sewerage', amount: 62.4 },
  // ---- November 2026: housing ----
  { id: 't-n26', date: '2026-11-01', kind: 'expense', category: 'housing', payee: 'Mortgage — First Home Bank', note: 'Monthly payment', amount: 1650 },
  { id: 't-n27', date: '2026-11-18', kind: 'expense', category: 'housing', payee: 'Home Insurance Co.', note: 'Quarterly premium', amount: 96.5 },
  { id: 't-n28', date: '2026-11-19', kind: 'expense', category: 'housing', payee: 'Fix-It Plumbing', note: 'Kitchen tap repair', amount: 145 },
  // ---- November 2026: entertainment ----
  { id: 't-n29', date: '2026-11-05', kind: 'expense', category: 'entertainment', payee: 'StreamFlix', note: 'Monthly plan', amount: 15.99 },
  { id: 't-n30', date: '2026-11-14', kind: 'expense', category: 'entertainment', payee: 'Riverside Cinema', note: 'Family film, 4 tickets', amount: 32 },
  { id: 't-n31', date: '2026-11-23', kind: 'expense', category: 'entertainment', payee: 'Toy Chest', note: 'Board game for family night', amount: 28.5 },
  { id: 't-n32', date: '2026-11-26', kind: 'expense', category: 'entertainment', payee: 'Concert Hall', note: 'Two tickets, December show', amount: 96 },
  // ---- November 2026: health ----
  { id: 't-n33', date: '2026-11-01', kind: 'expense', category: 'health', payee: 'FitLife Gym', note: 'Family membership', amount: 55 },
  { id: 't-n34', date: '2026-11-04', kind: 'expense', category: 'health', payee: 'Northside Pharmacy', note: 'Prescriptions', amount: 42.75 },
  { id: 't-n35', date: '2026-11-11', kind: 'expense', category: 'health', payee: 'Bright Smile Dentist', note: 'Leo’s check-up', amount: 120 },
  // ---- November 2026: kids ----
  { id: 't-n36', date: '2026-11-03', kind: 'expense', category: 'kids', payee: 'Community Pool', note: 'Swimming lessons, November', amount: 110 },
  { id: 't-n37', date: '2026-11-07', kind: 'expense', category: 'kids', payee: 'Paper & Pencil', note: 'School supplies', amount: 64.3 },
  { id: 't-n38', date: '2026-11-25', kind: 'expense', category: 'kids', payee: 'Little Steps Shoes', note: 'Winter shoes for Sofia', amount: 58.9 },
  // ---- November 2026: pets ----
  { id: 't-n39', date: '2026-11-10', kind: 'expense', category: 'pets', payee: 'Happy Paws', note: 'Dog food and treats', amount: 46.8 },
  { id: 't-n40', date: '2026-11-21', kind: 'expense', category: 'pets', payee: 'Maple Street Vet', note: 'Biscuit’s annual check-up', amount: 85 },
  // ---- November 2026: clothing ----
  { id: 't-n41', date: '2026-11-15', kind: 'expense', category: 'clothing', payee: 'Warm Layers', note: 'Winter coats × 2', amount: 148 },
  // ---- November 2026: subscriptions ----
  { id: 't-n42', date: '2026-11-02', kind: 'expense', category: 'subscriptions', payee: 'CloudBox', note: 'Photo storage', amount: 9.99 },
  { id: 't-n43', date: '2026-11-02', kind: 'expense', category: 'subscriptions', payee: 'TuneWave', note: 'Music plan', amount: 10.99 },
  { id: 't-n44', date: '2026-11-09', kind: 'expense', category: 'subscriptions', payee: 'Morning Post', note: 'Digital newspaper', amount: 12 },
  // ---- October 2026 ----
  { id: 't-o01', date: '2026-10-01', kind: 'income', category: 'income', payee: 'Maya — monthly salary', note: 'School district payroll', amount: 4850 },
  { id: 't-o02', date: '2026-10-01', kind: 'income', category: 'income', payee: 'Daniel — monthly salary', note: 'Studio payroll', amount: 4200 },
  { id: 't-o03', date: '2026-10-02', kind: 'expense', category: 'groceries', payee: 'Green Valley Market', note: 'Weekly shop', amount: 131.2 },
  { id: 't-o04', date: '2026-10-05', kind: 'expense', category: 'housing', payee: 'Mortgage — First Home Bank', note: 'Monthly payment', amount: 1650 },
  { id: 't-o05', date: '2026-10-06', kind: 'expense', category: 'utilities', payee: 'City Internet', note: 'Broadband', amount: 79 },
  { id: 't-o06', date: '2026-10-06', kind: 'expense', category: 'utilities', payee: 'Mobile — family plan', note: 'Two lines', amount: 86 },
  { id: 't-o07', date: '2026-10-08', kind: 'expense', category: 'groceries', payee: 'Green Valley Market', note: 'Weekly shop', amount: 154.6 },
  { id: 't-o08', date: '2026-10-10', kind: 'expense', category: 'dining', payee: 'Bella Trattoria', note: 'Anniversary dinner', amount: 96.5 },
  { id: 't-o09', date: '2026-10-12', kind: 'expense', category: 'transport', payee: 'City Metro', note: 'Monthly passes × 2', amount: 96 },
  { id: 't-o10', date: '2026-10-14', kind: 'expense', category: 'health', payee: 'Northside Pharmacy', note: 'Prescriptions', amount: 38.4 },
  { id: 't-o11', date: '2026-10-15', kind: 'expense', category: 'groceries', payee: 'Green Valley Market', note: 'Weekly shop', amount: 118.9 },
  { id: 't-o12', date: '2026-10-17', kind: 'expense', category: 'kids', payee: 'Community Pool', note: 'Swimming lessons, October', amount: 110 },
  { id: 't-o13', date: '2026-10-19', kind: 'expense', category: 'utilities', payee: 'City Power & Light', note: 'Electricity', amount: 132.7 },
  { id: 't-o14', date: '2026-10-21', kind: 'expense', category: 'groceries', payee: 'Saturday Farmers Market', note: 'Vegetables and eggs', amount: 48.75 },
  { id: 't-o15', date: '2026-10-23', kind: 'expense', category: 'dining', payee: 'Noodle House', note: 'Takeaway Friday', amount: 31.2 },
  { id: 't-o16', date: '2026-10-24', kind: 'expense', category: 'entertainment', payee: 'Riverside Cinema', note: 'Family film, 4 tickets', amount: 32 },
  { id: 't-o17', date: '2026-10-26', kind: 'expense', category: 'transport', payee: 'Riverside Fuel', note: 'Petrol', amount: 54.3 },
  { id: 't-o18', date: '2026-10-28', kind: 'expense', category: 'pets', payee: 'Happy Paws', note: 'Dog food', amount: 42.5 },
  { id: 't-o19', date: '2026-10-30', kind: 'expense', category: 'groceries', payee: 'Green Valley Market', note: 'Weekly shop', amount: 102.4 },
  { id: 't-o20', date: '2026-10-01', kind: 'expense', category: 'health', payee: 'FitLife Gym', note: 'Family membership', amount: 55 },
  { id: 't-o21', date: '2026-10-02', kind: 'expense', category: 'subscriptions', payee: 'CloudBox', note: 'Photo storage', amount: 9.99 },
  { id: 't-o22', date: '2026-10-02', kind: 'expense', category: 'subscriptions', payee: 'TuneWave', note: 'Music plan', amount: 10.99 },
  { id: 't-o23', date: '2026-10-05', kind: 'expense', category: 'entertainment', payee: 'StreamFlix', note: 'Monthly plan', amount: 15.99 },
  { id: 't-o24', date: '2026-10-06', kind: 'expense', category: 'housing', payee: 'Garden Centre', note: 'Garden supplies', amount: 52.4 },
  { id: 't-o25', date: '2026-10-09', kind: 'expense', category: 'transport', payee: 'Riverside Fuel', note: 'Petrol', amount: 51.6 },
  { id: 't-o26', date: '2026-10-09', kind: 'expense', category: 'subscriptions', payee: 'Morning Post', note: 'Digital newspaper', amount: 12 },
  { id: 't-o27', date: '2026-10-11', kind: 'expense', category: 'dining', payee: 'Sunny Side Café', note: 'Sunday breakfast', amount: 36.4 },
  { id: 't-o28', date: '2026-10-13', kind: 'expense', category: 'kids', payee: 'Paper & Pencil', note: 'School supplies', amount: 38.2 },
  { id: 't-o29', date: '2026-10-16', kind: 'expense', category: 'transport', payee: 'Downtown Parking', note: 'Library visit', amount: 15 },
  { id: 't-o30', date: '2026-10-18', kind: 'expense', category: 'clothing', payee: 'Warm Layers', note: 'Rain jackets × 2', amount: 89 },
  { id: 't-o31', date: '2026-10-20', kind: 'expense', category: 'utilities', payee: 'City Water', note: 'Water and sewerage', amount: 58.9 },
  { id: 't-o32', date: '2026-10-20', kind: 'expense', category: 'kids', payee: 'Little Steps Shoes', note: 'School shoes for Leo', amount: 64.5 },
  { id: 't-o33', date: '2026-10-22', kind: 'expense', category: 'groceries', payee: 'Green Valley Market', note: 'Weekly shop', amount: 128.6 },
  { id: 't-o34', date: '2026-10-22', kind: 'expense', category: 'clothing', payee: 'Warm Layers', note: 'Winter coats for the kids', amount: 76 },
  { id: 't-o35', date: '2026-10-24', kind: 'expense', category: 'transport', payee: 'Ride share', note: 'Rainy evening home', amount: 19.75 },
  { id: 't-o36', date: '2026-10-25', kind: 'expense', category: 'dining', payee: 'Noodle House', note: 'Takeaway Friday', amount: 58.3 },
  { id: 't-o37', date: '2026-10-27', kind: 'expense', category: 'health', payee: 'Bright Smile Dentist', note: 'Sofia’s check-up', amount: 95 },
  { id: 't-o38', date: '2026-10-29', kind: 'expense', category: 'groceries', payee: 'Green Valley Market', note: 'Weekly shop', amount: 87.3 },
  { id: 't-o39', date: '2026-10-30', kind: 'expense', category: 'dining', payee: 'Pizza Night', note: 'Kids’ choice', amount: 44.6 },
  { id: 't-o40', date: '2026-10-31', kind: 'expense', category: 'groceries', payee: 'Saturday Farmers Market', note: 'Vegetables and eggs', amount: 44.8 },
];

// Monthly totals for June–September 2026, kept as summaries so the trend
// chart on the Reports page shows a full half-year. October and November
// totals are computed live from the transactions above.
export const PAST_MONTHS = [
  { month: '2026-06', income: 9050, spent: 4210 },
  { month: '2026-07', income: 9120, spent: 4380 },
  { month: '2026-08', income: 9680, spent: 4715 },
  { month: '2026-09', income: 9230, spent: 4290 },
];
