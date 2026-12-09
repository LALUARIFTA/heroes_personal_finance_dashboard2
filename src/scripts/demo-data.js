const DEMO_ACCOUNT_NUMBER = 'DEMO-0001';
const STORAGE_KEY = 'heroes_finance_state_v1';

const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', rate: 1, locale: 'en-US', decimals: 2 },
  IDR: { code: 'IDR', symbol: 'Rp', rate: 15850, locale: 'id-ID', decimals: 0 },
  MYR: { code: 'MYR', symbol: 'RM', rate: 4.45, locale: 'ms-MY', decimals: 2 },
};

const DEFAULT_STATE = {
  activePage: 'overview',
  currency: 'USD',
  baseBalanceOffset: 90766.21, // Base balance before net transactions so initial Active Balance = $92,142.10
  rewardsAmount: 12172.07,
  heroesPoints: 4780,
  vouchers: 124,
  earningTarget: 8400,
  spendingMonth: 'April',
  cashflowRange: '30D',
  wealthRange: '1Y',
  privacy: {
    balance: false,
    points: false,
    vouchers: false,
  },
  pendingConfirmation: {
    id: 'pend-asivest',
    title: 'Asivest Subscriptions',
    amount: 300,
    category: 'Entertainment',
    subtitle: 'Payment confirmation',
    dismissed: false,
  },
  notifications: [
    { id: 'n1', title: 'Salary Payment Received', desc: '+$5,000.00 deposited to your Heroes account', time: '2h ago', read: false, type: 'success' },
    { id: 'n2', title: 'Payment Confirmation Needed', desc: 'Asivest Subscriptions ($300.00) awaiting approval', time: '4h ago', read: false, type: 'warning' },
    { id: 'n3', title: 'Priority Reward Unlocked', desc: 'You earned +420 Heroes Points this week', time: 'Yesterday', read: false, type: 'info' },
    { id: 'n4', title: 'Macbook Pro Purchase', desc: '-$4,000.00 charged via Heroes Metal Card', time: 'Yesterday', read: true, type: 'danger' },
  ],
  unreadNotifCount: 24,
  transactions: [
    { id: 'tx-101', title: 'Salary Payment', type: 'income', category: 'Salary', amount: 5000.00, date: '2026-04-12', time: '09:00 AM', month: 'April', status: 'Completed', note: 'Monthly engineering payroll deposit', icon: 'meta', image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=120&q=80' },
    { id: 'tx-102', title: 'Buy - Macbook Pro', type: 'expense', category: 'Others', amount: 4000.00, date: '2026-04-11', time: '02:30 PM', month: 'April', status: 'Completed', note: 'Apple Store M4 Max 16-inch Workstation', icon: 'apple', image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=120&q=80' },
    { id: 'tx-103', title: 'Refund - Google Pay', type: 'income', category: 'Others', amount: 120.00, date: '2026-04-01', time: '11:15 AM', month: 'April', status: 'Completed', note: 'Duplicate cloud subscription refund', icon: 'google', image: 'https://images.unsplash.com/photo-1573804633927-bfcbcd909acd?auto=format&fit=crop&w=120&q=80' },
    { id: 'tx-104', title: 'Apartment Monthly Rent', type: 'expense', category: 'Rent', amount: 500.02, date: '2026-04-02', time: '08:00 AM', month: 'April', status: 'Completed', note: 'Skyline Residence Unit 14B', icon: 'home', image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=120&q=80' },
    { id: 'tx-105', title: 'Metro & Ride-Hailing', type: 'expense', category: 'Transport', amount: 217.00, date: '2026-04-05', time: '06:20 PM', month: 'April', status: 'Completed', note: 'Monthly transit pass & airport rides', icon: 'car', image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=120&q=80' },
    { id: 'tx-106', title: 'Whole Foods & Dining', type: 'expense', category: 'Food', amount: 100.00, date: '2026-04-07', time: '01:10 PM', month: 'April', status: 'Completed', note: 'Organic groceries and coffee', icon: 'utensils', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=120&q=80' },
    { id: 'tx-107', title: 'Cinema & Streaming Pack', type: 'expense', category: 'Entertainment', amount: 100.00, date: '2026-04-08', time: '08:45 PM', month: 'April', status: 'Completed', note: 'IMAX tickets and Spotify Duo', icon: 'gamepad-2', image: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=120&q=80' },
    { id: 'tx-108', title: 'Dividend Payout - S&P 500', type: 'income', category: 'Investment', amount: 2000.00, date: '2026-04-04', time: '10:00 AM', month: 'April', status: 'Completed', note: 'Quarterly ETF dividend distribution', icon: 'trending-up', image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=120&q=80' },
    { id: 'tx-109', title: 'UI/UX Advisory Retainer', type: 'income', category: 'Freelance', amount: 1335.01, date: '2026-04-06', time: '04:30 PM', month: 'April', status: 'Completed', note: 'Design system architecture sprint', icon: 'briefcase', image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=120&q=80' },
    { id: 'tx-110', title: 'Cashback & Referral Bonus', type: 'income', category: 'Others', amount: 366.00, date: '2026-04-09', time: '03:00 PM', month: 'April', status: 'Pending', note: 'Heroes Priority quarterly cashback', icon: 'gift', image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=120&q=80' },
    { id: 'tx-111', title: 'March Apartment Rent', type: 'expense', category: 'Rent', amount: 461.20, date: '2026-03-02', time: '08:00 AM', month: 'March', status: 'Completed', note: 'Previous month rent payment', icon: 'home', image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=120&q=80' },
    { id: 'tx-112', title: 'March Commute & Fuel', type: 'expense', category: 'Transport', amount: 185.00, date: '2026-03-14', time: '05:15 PM', month: 'March', status: 'Completed', note: 'EV charging & city transit', icon: 'car', image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=120&q=80' },
    { id: 'tx-113', title: 'March Dining Out', type: 'expense', category: 'Food', amount: 124.50, date: '2026-03-19', time: '07:40 PM', month: 'March', status: 'Completed', note: 'Team dinner & cafes', icon: 'utensils', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=120&q=80' },
    { id: 'tx-114', title: 'February Rent', type: 'expense', category: 'Rent', amount: 460.00, date: '2026-02-02', time: '08:00 AM', month: 'February', status: 'Completed', note: 'February residence lease', icon: 'home', image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=120&q=80' },
    { id: 'tx-115', title: 'February Concerts', type: 'expense', category: 'Entertainment', amount: 145.00, date: '2026-02-18', time: '09:00 PM', month: 'February', status: 'Flagged', note: 'Live music festival pass', icon: 'gamepad-2', image: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=120&q=80' },
  ],
  holdings: [
    { id: 'w-1', name: 'Vanguard S&P 500 ETF', ticker: 'VOO', category: 'ETF', units: 85, avgPrice: 445.00, currentPrice: 512.40, change24h: 1.42, status: 'Active', image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=120&q=80' },
    { id: 'w-2', name: 'Apple Inc.', ticker: 'AAPL', category: 'Stocks', units: 110, avgPrice: 178.50, currentPrice: 224.80, change24h: 2.15, status: 'Active', image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=120&q=80' },
    { id: 'w-3', name: 'Bitcoin Treasury', ticker: 'BTC', category: 'Crypto', units: 0.42, avgPrice: 58200.00, currentPrice: 84500.00, change24h: 3.84, status: 'Active', image: 'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=120&q=80' },
    { id: 'w-4', name: 'Urban Prime REIT', ticker: 'UPRE', category: 'Real Estate', units: 320, avgPrice: 64.00, currentPrice: 71.25, change24h: -0.45, status: 'Active', image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=120&q=80' },
    { id: 'w-5', name: 'US Treasury 10Y Bond', ticker: 'UST10', category: 'Bonds', units: 150, avgPrice: 98.20, currentPrice: 101.40, change24h: 0.28, status: 'Locked', image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=120&q=80' },
    { id: 'w-6', name: 'NVIDIA Corporation', ticker: 'NVDA', category: 'Stocks', units: 140, avgPrice: 92.00, currentPrice: 138.60, change24h: 4.12, status: 'Active', image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=120&q=80' },
  ],
  cards: [
    { id: 'c-1', name: 'Heroes Priority Metal', holder: 'Siburian', last4: '4829', fullNumber: '0000 0000 0000 4829', cvv: '000', expiry: '09/29', network: 'Visa Infinite', limit: 25000, used: 6420, status: 'Active', theme: 'indigo', showDetails: false },
    { id: 'c-2', name: 'Heroes Obsidian Gold', holder: 'Siburian', last4: '9104', fullNumber: '0000 0000 0000 9104', cvv: '000', expiry: '11/28', network: 'Mastercard World', limit: 15000, used: 3180, status: 'Active', theme: 'obsidian', showDetails: false },
    { id: 'c-3', name: 'Cloud & SaaS Virtual', holder: 'Siburian', last4: '3318', fullNumber: '0000 0000 0000 3318', cvv: '000', expiry: '05/27', network: 'Visa Virtual', limit: 5000, used: 1240, status: 'Active', theme: 'slate', showDetails: false },
    { id: 'c-4', name: 'Travel Multi-Currency', holder: 'Siburian', last4: '7762', fullNumber: '0000 0000 0000 7762', cvv: '000', expiry: '02/28', network: 'Mastercard', limit: 10000, used: 890, status: 'Frozen', theme: 'amber', showDetails: false },
  ],
  goals: [
    { id: 'g-1', title: 'Tokyo Autumn Retreat', category: 'Travel', target: 8500, saved: 6200, dueDate: '2026-10-15', status: 'On Track', image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=160&q=80' },
    { id: 'g-2', title: 'Emergency Reserve Fund', category: 'Safety Net', target: 30000, saved: 26400, dueDate: '2026-12-31', status: 'On Track', image: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=160&q=80' },
    { id: 'g-3', title: 'Home Studio Upgrade', category: 'Equipment', target: 4500, saved: 4500, dueDate: '2026-05-01', status: 'Completed', image: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=160&q=80' },
    { id: 'g-4', title: 'Annual Cloud & Domain Bill', category: 'Recurring Bill', target: 1200, saved: 750, dueDate: '2026-06-20', status: 'Pending', image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=160&q=80' },
    { id: 'g-5', title: 'Electric SUV Downpayment', category: 'Vehicle', target: 18000, saved: 9800, dueDate: '2027-03-01', status: 'On Track', image: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=160&q=80' },
  ]
};
