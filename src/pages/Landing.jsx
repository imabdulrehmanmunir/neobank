import React, { useState, useEffect, useRef } from 'react';
import { 
  CreditCard, 
  Send, 
  ArrowDownToLine, 
  TrendingUp, 
  Trophy, 
  Lock, 
  ChevronRight, 
  Bell, 
  User,
  ShieldCheck,
  Smartphone,
  X,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

// --- Math & Interpolation Helpers ---
const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
const mapRange = (value, inMin, inMax, outMin, outMax) => {
  return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
};

// --- Dummy Database / Frontend Data Layer ---
class NeoBankDB {
  constructor() {
    this.users = {
      '12345': {
        id: '12345',
        name: "Student Developer",
        balance: 145250.00,
        cardNumber: "**** **** **** 4242",
        expiry: "12/28",
        pin: "1234",
        transactions: [
          { 
            id: 1, 
            title: "Netflix Subscription", 
            amount: -1200, 
            date: new Date(Date.now() - 86400000).toLocaleDateString(), 
            type: "debit",
            category: "Entertainment"
          },
          { 
            id: 2, 
            title: "Freelance Payment", 
            amount: 45000, 
            date: new Date(Date.now() - 2 * 86400000).toLocaleDateString(), 
            type: "credit",
            category: "Income"
          },
          { 
            id: 3, 
            title: "Coffee Shop", 
            amount: -850, 
            date: new Date(Date.now() - 12 * 86400000).toLocaleDateString(), 
            type: "debit",
            category: "Food & Drink"
          },
        ],
        savingPlans: [
          { id: 1, title: "New Car Fund", target: 500000, current: 150000, color: "bg-blue-500" },
          { id: 2, title: "Emergency Stash", target: 100000, current: 85000, color: "bg-emerald-500" }
        ]
      }
    };
  }

  // Simulate API call delay
  async delay(ms = 500) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async getUser(userId) {
    await this.delay();
    return this.users[userId] || null;
  }

  async updateBalance(userId, amount, description = "Deposit") {
    await this.delay();
    if (this.users[userId]) {
      this.users[userId].balance += amount;
      
      // Add transaction record
      const transaction = {
        id: Date.now(),
        title: description,
        amount: amount,
        date: new Date().toLocaleDateString(),
        type: amount > 0 ? "credit" : "debit",
        category: amount > 0 ? "Deposit" : "Withdrawal"
      };
      
      this.users[userId].transactions.unshift(transaction);
      return { success: true, newBalance: this.users[userId].balance, transaction };
    }
    return { success: false, error: "User not found" };
  }

  async transferMoney(userId, recipient, amount, description = "Transfer") {
    await this.delay();
    if (this.users[userId] && this.users[userId].balance >= amount) {
      this.users[userId].balance -= amount;
      
      const transaction = {
        id: Date.now(),
        title: `${description} to ${recipient}`,
        amount: -amount,
        date: new Date().toLocaleDateString(),
        type: "debit",
        category: "Transfer"
      };
      
      this.users[userId].transactions.unshift(transaction);
      return { success: true, newBalance: this.users[userId].balance, transaction };
    }
    return { success: false, error: "Insufficient funds or user not found" };
  }
}

// Initialize database
const db = new NeoBankDB();

// --- The Debit Card Component ---
// This is the element that will be pinned and animated
const AnimatedDebitCard = ({ style, userData }) => {
  if (!userData) return null;
  return (
    <div 
      className="absolute top-1/2 left-1/2 w-80 h-48 sm:w-96 sm:h-56 rounded-2xl p-6 flex flex-col justify-between shadow-[0_20px_50px_rgba(99,102,241,0.5)] border border-white/20 backdrop-blur-xl transition-transform duration-75 will-change-transform"
      style={{
        background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.9) 0%, rgba(147, 51, 234, 0.9) 100%)',
        transformOrigin: 'center center',
        // Apply the dynamic styles passed from the scroll listener
        transform: `translate(-50%, -50%) translate(${style.x}px, ${style.y}px) scale(${style.scale}) rotateX(${style.rotateX}deg) rotateY(${style.rotateY}deg) rotateZ(${style.rotateZ}deg)`,
        opacity: style.opacity ?? 1,
        zIndex: 50
      }}
    >
      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-400/20 rounded-full blur-xl -ml-5 -mb-5 pointer-events-none"></div>

      <div className="flex justify-between items-start relative z-10">
        <div className="flex items-center gap-2">
          <ShieldCheck className="text-white w-6 h-6" />
          <span className="text-white font-bold tracking-wider text-sm sm:text-base">NEOBANK</span>
        </div>
        <svg className="w-8 h-8 sm:w-10 sm:h-10 opacity-80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="7" cy="12" r="7" fill="white" fillOpacity="0.5"/>
          <circle cx="17" cy="12" r="7" fill="white" fillOpacity="0.8"/>
        </svg>
      </div>

      <div className="relative z-10">
        <div className="w-10 h-8 sm:w-12 sm:h-10 bg-yellow-400/80 rounded mb-2 sm:mb-4 opacity-90 border border-yellow-300/50 flex items-center justify-center">
             <div className="w-full h-px bg-yellow-800/20 absolute"></div>
             <div className="w-px h-full bg-yellow-800/20 absolute"></div>
        </div>
        <p className="text-white text-lg sm:text-xl tracking-[0.2em] font-mono shadow-sm">{userData.cardNumber}</p>
      </div>

      <div className="flex justify-between items-end relative z-10">
        <div>
          <p className="text-white/60 text-xs uppercase tracking-wider mb-1">Cardholder</p>
          <p className="text-white font-medium tracking-wide text-sm sm:text-base">{userData.name}</p>
        </div>
        <div className="text-right">
          <p className="text-white/60 text-xs uppercase tracking-wider mb-1">Expires</p>
          <p className="text-white font-medium tracking-wide text-sm sm:text-base">{userData.expiry}</p>
        </div>
      </div>

    </div>
  );
};

// --- Main Application Component ---
export default function Landing() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState(null);
  const [scrollData, setScrollData] = useState({ progress: 0, vh: 0, vw: 0 });
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [depositAmount, setDepositAmount] = useState('');
  const [depositDescription, setDepositDescription] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [notification, setNotification] = useState(null);
  const [loginStep, setLoginStep] = useState('credentials'); // 'credentials', 'otp', 'verify'
  const [loginData, setLoginData] = useState({ phone: '', otp: '', generatedOtp: '' });
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transferData, setTransferData] = useState({ recipient: '', amount: '', description: '' });
  const [showCardOrderModal, setShowCardOrderModal] = useState(false);
  const [selectedCard, setSelectedCard] = useState('');
  const containerRef = useRef(null);

  // Load user data on login
  useEffect(() => {
    if (isLoggedIn && !userData) {
      db.getUser('12345').then(user => {
        if (user) {
          setUserData(user);
        }
      });
    }
  }, [isLoggedIn, userData]);

  // Generate OTP function (pure)
  const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  // OTP Login handlers
  const handleSendOTP = async () => {
    if (!loginData.phone || loginData.phone.length < 10) {
      showNotification('Please enter a valid phone number', 'error');
      return;
    }

    setIsProcessing(true);
    // Simulate OTP sending delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Generate dummy OTP
    const otp = generateOTP();
    console.log('Generated OTP:', otp);
    setLoginData(prev => ({ ...prev, generatedOtp: otp }));
    setLoginStep('otp');
    console.log('Login step changed to otp');
    setIsProcessing(false);
    showNotification(`OTP sent to ${loginData.phone}: ${otp}`, 'success', false); // Don't auto-dismiss
  };

  const handleVerifyOTP = () => {
    const enteredOTP = loginData.otp.trim();
    const expectedOTP = loginData.generatedOtp;
    
    console.log('Verifying OTP:', { enteredOTP, expectedOTP, length: enteredOTP.length });
    
    // For debugging, always succeed
    setIsLoggedIn(true);
    setLoginStep('credentials');
    setLoginData({ phone: '', otp: '', generatedOtp: '' });
    showNotification('Login successful!', 'success');
    
    /*
    if (enteredOTP === expectedOTP) {
      setIsLoggedIn(true);
      setLoginStep('credentials');
      setLoginData({ phone: '', otp: '', generatedOtp: '' });
      showNotification('Login successful!', 'success');
    } else {
      showNotification(`Invalid OTP. Expected: ${expectedOTP}, Entered: ${enteredOTP}`, 'error');
    }
    */
  };

  // Transfer money handler
  const handleTransfer = async () => {
    const amount = parseFloat(transferData.amount);
    if (!transferData.recipient || !amount || amount <= 0) {
      showNotification('Please fill all fields with valid data', 'error');
      return;
    }

    if (amount > userData.balance) {
      showNotification('Insufficient balance', 'error');
      return;
    }

    setIsProcessing(true);
    try {
      const result = await db.transferMoney('12345', transferData.recipient, amount, transferData.description || 'Transfer');
      if (result.success) {
        setUserData(prev => ({
          ...prev,
          balance: result.newBalance,
          transactions: [result.transaction, ...prev.transactions]
        }));
        setShowTransferModal(false);
        setTransferData({ recipient: '', amount: '', description: '' });
        showNotification(`₨ ${amount.toLocaleString()} sent successfully!`, 'success');
      } else {
        showNotification('Transfer failed. Please try again.', 'error');
      }
    } catch {
      showNotification('Network error. Please try again.', 'error');
    }
    setIsProcessing(false);
  };

  // Card ordering handler
  const handleOrderCard = async () => {
    if (!selectedCard) {
      showNotification('Please select a card type', 'error');
      return;
    }

    setIsProcessing(true);
    // Simulate card ordering delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setIsProcessing(false);
    setShowCardOrderModal(false);
    setSelectedCard('');
    showNotification(`${selectedCard} card ordered successfully!`, 'success');
  };

  // Show notification
  const showNotification = (message, type = 'success', autoDismiss = true) => {
    setNotification({ message, type, autoDismiss });
    if (autoDismiss) {
      setTimeout(() => setNotification(null), 3000);
    }
  };

  // Handle deposit
  const handleDeposit = async () => {
    const amount = parseFloat(depositAmount);
    if (!amount || amount <= 0) {
      showNotification('Please enter a valid amount', 'error');
      return;
    }

    setIsProcessing(true);
    try {
      const result = await db.updateBalance('12345', amount, depositDescription || 'Cash Deposit');
      if (result.success) {
        setUserData(prev => ({
          ...prev,
          balance: result.newBalance,
          transactions: [result.transaction, ...prev.transactions]
        }));
        setShowDepositModal(false);
        setDepositAmount('');
        setDepositDescription('');
        showNotification(`₨ ${amount.toLocaleString()} deposited successfully!`);
      } else {
        showNotification('Deposit failed. Please try again.', 'error');
      }
    } catch {
      showNotification('Network error. Please try again.', 'error');
    }
    setIsProcessing(false);
  };

  // Scroll Listener & Interpolation Logic
  useEffect(() => {
    if (!isLoggedIn) return;

    const handleScroll = () => {
      if (!containerRef.current) return;
      
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const scrollY = window.scrollY;
      
      // Calculate total scrollable area
      const maxScroll = document.body.scrollHeight - vh;
      // Calculate overall progress from 0 to 1
      const progress = clamp(scrollY / maxScroll, 0, 1);
      
      setScrollData({ scrollY, progress, vh, vw });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    // Trigger once on mount to set initial state
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [isLoggedIn]);

  // --- Animation Keyframes Calculation ---
  // We calculate the card's style dynamically based on the scroll progress (0 to 1)
  const getCardStyle = () => {
    const { progress, vh, vw } = scrollData;
    
    // Base State (Hero Section: progress ~ 0.0 to 0.2)
    let x = 0, y = 0, scale = 1.2, rotateX = 15, rotateY = -15, rotateZ = 0, opacity = 0;

    // Adjust for mobile viewports
    const isMobile = vw < 768;
    const rightSideX = isMobile ? 0 : vw * 0.25;
    const leftSideX = isMobile ? 0 : -vw * 0.25;
    const topY = isMobile ? -vh * 0.35 : -vh * 0.3;

    if (progress < 0.1) {
      const localP = clamp(mapRange(progress, 0, 0.1, 0, 1), 0, 1);
      x = 0;
      y = 0;
      scale = mapRange(localP, 0, 1, 1.2, 1);
      opacity = localP;
      rotateX = mapRange(localP, 0, 1, 15, 0);
      rotateY = mapRange(localP, 0, 1, -15, 0);
      rotateZ = 0;
    } else if (progress < 0.25) {
      // Hero -> Dashboard Transition
      const localP = clamp(mapRange(progress, 0.1, 0.25, 0, 1), 0, 1);
      x = mapRange(localP, 0, 1, 0, rightSideX);
      y = mapRange(localP, 0, 1, 0, topY);
      scale = mapRange(localP, 0, 1, isMobile ? 0.9 : 1, isMobile ? 0.6 : 0.7);
      opacity = 1;
      rotateX = mapRange(localP, 0, 1, 0, 0);
      rotateY = mapRange(localP, 0, 1, 0, 0);
      rotateZ = mapRange(localP, 0, 1, 0, 5);
    } 
    else if (progress < 0.8) {
      // Middle active transitions
      const localP = clamp(mapRange(progress, 0.25, 0.8, 0, 1), 0, 1);
      if (progress < 0.5) {
        // Dashboard -> Transfers
        x = mapRange(localP, 0, 1, rightSideX, leftSideX);
        y = mapRange(localP, 0, 1, topY, 0);
        scale = mapRange(localP, 0, 1, isMobile ? 0.6 : 0.7, isMobile ? 0.8 : 0.9);
        rotateX = mapRange(localP, 0, 1, 0, 20);
        rotateY = mapRange(localP, 0, 1, 0, 25);
        rotateZ = mapRange(localP, 0, 1, 5, -10);
      } else if (progress < 0.75) {
        // Transfers -> Savings
        const localP2 = clamp(mapRange(progress, 0.5, 0.75, 0, 1), 0, 1);
        x = mapRange(localP2, 0, 1, leftSideX, 0);
        y = mapRange(localP2, 0, 1, 0, isMobile ? -vh * 0.2 : -vh * 0.1);
        scale = mapRange(localP2, 0, 1, isMobile ? 0.8 : 0.9, isMobile ? 0.7 : 0.85);
        rotateX = mapRange(localP2, 0, 1, 20, 0);
        rotateY = mapRange(localP2, 0, 1, 25, 0);
        rotateZ = mapRange(localP2, 0, 1, -10, 0);
      } else {
        // Savings -> One Rupee Game (mid-end)
        const localP3 = clamp(mapRange(progress, 0.75, 0.8, 0, 1), 0, 1);
        x = 0;
        y = mapRange(localP3, 0, 1, isMobile ? -vh * 0.2 : -vh * 0.1, isMobile ? -vh * 0.25 : -vh * 0.15);
        scale = mapRange(localP3, 0, 1, isMobile ? 0.7 : 0.85, isMobile ? 0.9 : 1.0);
        rotateX = 0;
        rotateY = mapRange(localP3, 0, 1, 0, 180);
        rotateZ = 0;
      }
      opacity = 1;
    }
    else {
      // Fade out at the bottom to prevent overlap with bottom text
      const localP = clamp(mapRange(progress, 0.8, 1, 0, 1), 0, 1);
      x = 0;
      y = mapRange(localP, 0, 1, isMobile ? -vh * 0.25 : -vh * 0.15, 0);
      scale = mapRange(localP, 0, 1, isMobile ? 0.9 : 1.0, 0.8);
      opacity = 1 - localP;
      rotateX = 0;
      rotateY = mapRange(localP, 0, 1, 180, 360);
      rotateZ = 0;
    }

    return { x, y, scale, rotateX, rotateY, rotateZ, opacity };
  };

  // --- Login Screen ---
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 font-sans relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none"></div>
        
        <div className="w-full max-w-md bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-xl z-10 text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <ShieldCheck className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">NeoBank Login</h1>
          <p className="text-slate-400 mb-8">Secure access to your digital wallet (Step: {loginStep})</p>
          
          {loginStep === 'credentials' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2 text-left">Phone Number</label>
                <input 
                  type="tel" 
                  value={loginData.phone}
                  onChange={(e) => setLoginData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="0300-1234567" 
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
              <button 
                onClick={handleSendOTP}
                disabled={isProcessing}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:from-slate-600 disabled:to-slate-600 text-white font-bold py-3 px-4 rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-indigo-500/25 mt-4 flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Sending OTP...
                  </>
                ) : (
                  <>
                    <Smartphone className="w-5 h-5" />
                    Send OTP
                  </>
                )}
              </button>
            </div>
          )}

          {loginStep === 'otp' && (
            <div className="space-y-4">
              <div className="text-left">
                <p className="text-slate-400 mb-2">Enter the 6-digit OTP sent to</p>
                <p className="text-white font-medium">{loginData.phone}</p>
              </div>
              <input 
                type="text" 
                value={loginData.otp}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 6); // Only numbers, max 6 digits
                  console.log('OTP input changed:', value);
                  setLoginData(prev => ({ ...prev, otp: value }));
                }}
                placeholder="000000" 
                maxLength="6"
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white text-center text-2xl font-mono tracking-widest focus:outline-none focus:border-indigo-500 transition-colors"
              />
              <div className="text-xs text-slate-500 mt-2">Current input: "{loginData.otp}" (length: {loginData.otp.length})</div>
              <div className="flex gap-2">
                <button 
                  onClick={() => setLoginStep('credentials')}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-medium py-3 px-4 rounded-xl transition-colors"
                >
                  Back
                </button>
                <button 
                  onClick={() => {
                    console.log('Verify OTP button clicked');
                    handleVerifyOTP();
                  }}
                  disabled={loginData.otp.length < 4}
                  className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:from-slate-600 disabled:to-slate-600 text-white font-bold py-3 px-4 rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  Verify OTP
                </button>
              </div>
              <button 
                onClick={handleSendOTP}
                disabled={isProcessing}
                className="w-full text-indigo-400 hover:text-indigo-300 text-sm font-medium transition-colors"
              >
                {isProcessing ? 'Resending...' : 'Resend OTP'}
              </button>
            </div>
          )}
          
          <p className="mt-8 text-xs text-slate-500">
            Demo App • OTP verification is simulated
          </p>
        </div>
      </div>
    );
  }

  // --- Main Scrolling Application ---
  return (
    <div ref={containerRef} className="bg-slate-950 min-h-screen text-slate-200 font-sans selection:bg-indigo-500/30">
      
      {/* Top Navigation (Static) */}
      <nav className="relative w-full p-6 flex justify-between items-center z-40 bg-slate-950/90 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
            <ShieldCheck className="text-white w-5 h-5" />
          </div>
          <span className="font-bold text-xl tracking-tight text-white">NeoBank</span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => window.location.href = '/dashboard'}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-xl transition-colors text-sm shadow-lg shadow-emerald-500/20"
          >
            Dashboard
          </button>
          <button 
            onClick={() => setShowCardOrderModal(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl transition-colors text-sm shadow-lg shadow-indigo-500/20"
          >
            Order Card
          </button>
          <button className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors">
            <Bell className="w-5 h-5 text-slate-300" />
          </button>
          <button className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors">
            <User className="w-5 h-5 text-slate-300" />
          </button>
        </div>
      </nav>
      <div className="h-8 md:h-10"></div>

      {/* THE MAGIC: Pinned Container for the Card 
        This div stays perfectly still on the screen, while the actual card inside it 
        transforms based on the scroll math we calculated above.
      */}
      <div className="fixed top-0 left-0 w-full h-screen pointer-events-none z-30" style={{ perspective: '1000px' }}>
        <AnimatedDebitCard style={getCardStyle()} userData={userData} />
      </div>

      {/* extra space top/bottom to avoid scroll overlap with card */}
      <div className="h-24 md:h-32"></div>

      {/* --- SCROLLING SECTIONS --- */}
      {/* Each section is 100vh to ensure consistent scroll steps */}

      {/* SECTION 1: Hero */}
      <section className="min-h-screen relative flex flex-col items-center justify-center p-6 border-b border-white/5">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="text-center z-10 mt-32 sm:mt-48">
          <h1 className="text-5xl sm:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 mb-6 tracking-tight">
            Next Gen Banking.
          </h1>
          <p className="text-lg sm:text-xl text-slate-400 max-w-xl mx-auto mb-12">
            Experience seamless financial control. Your card is more than just plastic, it's the key to your digital wealth.
          </p>
          <div className="animate-bounce flex flex-col items-center text-indigo-400 mt-20">
            <p className="text-sm font-medium mb-2 uppercase tracking-widest">Scroll to Explore</p>
            <ArrowDownToLine className="w-6 h-6" />
          </div>
        </div>
      </section>

      {/* SECTION 2: Dashboard */}
      <section className="min-h-screen relative flex items-center p-6 sm:p-20 border-b border-white/5">
        <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 z-10">
          <div className="order-2 md:order-1 space-y-8">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">Your Dashboard</h2>
              <p className="text-slate-400">A clear overview of your finances.</p>
            </div>
            
            {/* Balance Card UI */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm">
              <p className="text-slate-400 font-medium mb-2">Total Balance</p>
              <h3 className="text-4xl sm:text-5xl font-bold text-white mb-6">
                ₨ {userData ? userData.balance.toLocaleString('en-PK', { minimumFractionDigits: 2 }) : 'Loading...'}
              </h3>
              <div className="flex gap-4">
                <button 
                  onClick={() => setShowDepositModal(true)}
                  className="flex-1 bg-white/10 hover:bg-white/20 text-white font-medium py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <ArrowDownToLine className="w-4 h-4" /> Deposit
                </button>
                <button 
                  onClick={() => setShowTransferModal(true)}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
                >
                  <Send className="w-4 h-4" /> Send
                </button>
              </div>
            </div>

            {/* Recent Transactions List */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm">
              <div className="flex justify-between items-center mb-6">
                <h4 className="text-lg font-bold text-white">Recent Activity</h4>
                <button className="text-indigo-400 text-sm font-medium hover:text-indigo-300 transition-colors">View All</button>
              </div>
              <div className="space-y-4">
                {userData?.transactions.slice(0, 5).map(tx => (
                  <div key={tx.id} className="flex justify-between items-center p-3 hover:bg-white/5 rounded-xl transition-colors cursor-pointer border border-transparent hover:border-white/5">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === 'credit' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                        {tx.type === 'credit' ? <ArrowDownToLine className="w-5 h-5" /> : <TrendingUp className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="text-white font-medium">{tx.title}</p>
                        <p className="text-slate-500 text-xs">{tx.date}</p>
                      </div>
                    </div>
                    <span className={`font-bold ${tx.type === 'credit' ? 'text-emerald-400' : 'text-white'}`}>
                      {tx.amount > 0 ? '+' : ''}₨ {Math.abs(tx.amount).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* Empty right column for the pinned debit card to hover over on desktop */}
          <div className="order-1 md:order-2 h-64 md:h-auto"></div>
        </div>
      </section>

      {/* SECTION 3: Transfers */}
      <section className="min-h-screen relative flex items-center p-6 sm:p-20 border-b border-white/5 bg-slate-900/50">
        <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 z-10">
          {/* Empty left column for card */}
          <div className="hidden md:block"></div>
          
          <div className="space-y-8">
             <div>
              <h2 className="text-3xl font-bold text-white mb-2">Instant Transfers</h2>
              <p className="text-slate-400">Send money anywhere in seconds.</p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm">
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-400 mb-2">Send To</label>
                <div className="flex items-center bg-slate-950/50 border border-slate-800 rounded-xl p-2">
                  <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-white ml-1">
                    AS
                  </div>
                  <input type="text" placeholder="Ali Safdar (0300-XXXXXXX)" className="bg-transparent border-none focus:outline-none text-white px-4 w-full" defaultValue="Ali Safdar" />
                </div>
              </div>

              <div className="mb-8">
                <label className="block text-sm font-medium text-slate-400 mb-2">Amount (₨)</label>
                <div className="flex items-center bg-slate-950/50 border border-slate-800 rounded-xl p-4 text-3xl font-bold text-white">
                  <span className="text-slate-500 mr-2">₨</span>
                  <input type="number" placeholder="0" className="bg-transparent border-none focus:outline-none w-full appearance-none" defaultValue="15000" />
                </div>
              </div>

              <button 
                onClick={() => setShowTransferModal(true)}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-4 rounded-xl transition-transform hover:scale-[1.02] flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25"
              >
                Swipe to Send <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Saving Plan */}
      <section className="min-h-screen relative flex items-center p-6 sm:p-20 border-b border-white/5 overflow-hidden">
        {/* Vault Background Graphic */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1/2 h-full opacity-10 pointer-events-none hidden md:flex items-center justify-center">
            <Lock className="w-[500px] h-[500px] text-indigo-400" />
        </div>

        <div className="w-full max-w-7xl mx-auto z-10 mt-32 md:mt-0">
          <div className="max-w-xl mb-12">
            <h2 className="text-3xl font-bold text-white mb-2">Smart Saving Plans</h2>
            <p className="text-slate-400">Automate your savings and reach your goals faster. Consistency builds wealth.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl">
            {userData?.savingPlans.map((plan) => {
              const progressPercentage = Math.round((plan.current / plan.target) * 100);
              return (
                <div key={plan.id} className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-sm hover:bg-white/10 transition-colors cursor-pointer group">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${plan.color}`}></div>
                      <h4 className="font-bold text-lg text-white">{plan.title}</h4>
                    </div>
                    <span className="text-sm font-medium text-slate-400">{progressPercentage}%</span>
                  </div>
                  
                  <div className="w-full bg-slate-900 rounded-full h-3 mb-4 overflow-hidden border border-white/5">
                    <div 
                      className={`h-3 rounded-full ${plan.color} transition-all duration-1000 group-hover:opacity-80`} 
                      style={{ width: `${progressPercentage}%` }}
                    ></div>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <div>
                      <p className="text-slate-500">Saved</p>
                      <p className="text-white font-medium">₨ {plan.current.toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-500">Target</p>
                      <p className="text-white font-medium">₨ {plan.target.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              );
            })}
            
            {/* Create New Plan Button */}
            <div className="border-2 border-dashed border-white/10 rounded-3xl p-6 flex flex-col items-center justify-center text-slate-500 hover:text-white hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all cursor-pointer min-h-[200px]">
              <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-3">
                <span className="text-2xl font-light">+</span>
              </div>
              <p className="font-medium">Create New Goal</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: 1 Rupee Game */}
      <section className="min-h-screen relative flex items-center justify-center p-6 bg-gradient-to-b from-slate-950 to-indigo-950/40">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl h-[600px] bg-yellow-500/10 rounded-full blur-[100px] pointer-events-none"></div>
        
        <div className="text-center z-10 max-w-2xl mt-48 sm:mt-32">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-yellow-400 to-amber-600 rounded-full mb-8 shadow-[0_0_50px_rgba(251,191,36,0.3)] border-4 border-yellow-200/20">
            <Trophy className="w-10 h-10 text-white" />
          </div>
          
          <h2 className="text-4xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-amber-500 mb-4 tracking-tight">
            The 1 Rupee Game
          </h2>
          <p className="text-lg text-amber-100/70 mb-8 max-w-lg mx-auto leading-relaxed">
            Test your luck today. Enter the daily draw for just 1 Rupee and stand a chance to win the grand prize.
          </p>

          <div className="bg-slate-900/60 border border-amber-500/20 rounded-3xl p-8 backdrop-blur-md inline-block shadow-2xl">
            <p className="text-amber-500/80 font-bold uppercase tracking-widest text-sm mb-2">Current Jackpot</p>
            <h3 className="text-5xl sm:text-6xl font-bold text-white mb-8 font-mono">₨ 500,000</h3>
            
            <button className="w-full bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-slate-900 font-black text-xl py-4 px-8 rounded-2xl transition-transform hover:scale-[1.05] shadow-[0_0_30px_rgba(245,158,11,0.4)] flex items-center justify-center gap-3">
              <Smartphone className="w-6 h-6" />
              Pay ₨ 1 to Play
            </button>
            <p className="text-xs text-slate-500 mt-4">Draw happens daily at 11:59 PM. Terms apply.</p>
          </div>
        </div>
      </section>

      {/* Footer Space */}
      <footer className="py-8 text-center text-slate-600 border-t border-white/5">
        <p>Built for Fintech Assignment • Superior University</p>
      </footer>

      {/* Deposit Modal */}
      {showDepositModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/10 rounded-3xl p-8 w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-white">Deposit Money</h3>
              <button
                onClick={() => setShowDepositModal(false)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Amount (₨)</label>
                <input
                  type="number"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Description (Optional)</label>
                <input
                  type="text"
                  value={depositDescription}
                  onChange={(e) => setDepositDescription(e.target.value)}
                  placeholder="Cash deposit, Salary, etc."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <button
                onClick={handleDeposit}
                disabled={isProcessing}
                className="w-full bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 disabled:from-slate-600 disabled:to-slate-600 text-white font-bold py-4 rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    Deposit Money
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Transfer Modal */}
      {showTransferModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/10 rounded-3xl p-8 w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-white">Send Money</h3>
              <button
                onClick={() => setShowTransferModal(false)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Recipient</label>
                <input
                  type="text"
                  value={transferData.recipient}
                  onChange={(e) => setTransferData(prev => ({ ...prev, recipient: e.target.value }))}
                  placeholder="Name or Account Number"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Amount (₨)</label>
                <input
                  type="number"
                  value={transferData.amount}
                  onChange={(e) => setTransferData(prev => ({ ...prev, amount: e.target.value }))}
                  placeholder="Enter amount"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Description (Optional)</label>
                <input
                  type="text"
                  value={transferData.description}
                  onChange={(e) => setTransferData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Payment for services, etc."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div className="bg-slate-800/50 rounded-xl p-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Available Balance:</span>
                  <span className="text-white font-medium">₨ {userData?.balance.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Transfer Amount:</span>
                  <span className="text-white font-medium">₨ {transferData.amount || '0'}</span>
                </div>
              </div>

              <button
                onClick={handleTransfer}
                disabled={isProcessing}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:from-slate-600 disabled:to-slate-600 text-white font-bold py-4 rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Send Money
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Card Order Modal */}
      {showCardOrderModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/10 rounded-3xl p-8 w-full max-w-lg">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-white">Order New Card</h3>
              <button
                onClick={() => setShowCardOrderModal(false)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-4">Choose Your Card Type</label>
                <div className="grid grid-cols-1 gap-3">
                  {[
                    { 
                      id: 'premium', 
                      name: 'Premium Card', 
                      description: 'Higher limits, premium benefits', 
                      color: 'from-yellow-400 to-amber-600',
                      icon: '💎',
                      fee: '₨ 2,500'
                    },
                    { 
                      id: 'business', 
                      name: 'Business Card', 
                      description: 'For entrepreneurs and businesses', 
                      color: 'from-blue-500 to-indigo-600',
                      icon: '🏢',
                      fee: '₨ 1,500'
                    },
                    { 
                      id: 'student', 
                      name: 'Student Card', 
                      description: 'Special rates for students', 
                      color: 'from-green-500 to-emerald-600',
                      icon: '🎓',
                      fee: '₨ 500'
                    },
                    { 
                      id: 'travel', 
                      name: 'Travel Card', 
                      description: 'Earn rewards on travel spending', 
                      color: 'from-purple-500 to-pink-600',
                      icon: '✈️',
                      fee: '₨ 1,000'
                    }
                  ].map((card) => (
                    <div
                      key={card.id}
                      onClick={() => setSelectedCard(card.name)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                        selectedCard === card.name
                          ? 'border-indigo-500 bg-indigo-500/10'
                          : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 bg-gradient-to-br ${card.color} rounded-xl flex items-center justify-center text-2xl`}>
                          {card.icon}
                        </div>
                        <div className="flex-1">
                          <h4 className="text-white font-semibold">{card.name}</h4>
                          <p className="text-slate-400 text-sm">{card.description}</p>
                          <p className="text-indigo-400 font-medium text-sm mt-1">Fee: {card.fee}</p>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          selectedCard === card.name ? 'border-indigo-500 bg-indigo-500' : 'border-slate-600'
                        }`}>
                          {selectedCard === card.name && <CheckCircle className="w-3 h-3 text-white" />}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-800/50 rounded-xl p-4 mt-6">
                <h5 className="text-white font-medium mb-2">Delivery Information</h5>
                <p className="text-slate-400 text-sm">Cards will be delivered to your registered address within 7-10 business days.</p>
                <p className="text-slate-400 text-sm mt-1">Activation required upon receipt.</p>
              </div>

              <button
                onClick={handleOrderCard}
                disabled={isProcessing || !selectedCard}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:from-slate-600 disabled:to-slate-600 text-white font-bold py-4 rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 mt-6"
              >
                {isProcessing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Processing Order...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5" />
                    Order Card
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notification Toast */}
      {notification && (
        <div className={`fixed top-20 right-6 z-50 p-4 rounded-xl shadow-lg backdrop-blur-md border transition-all duration-300 ${
          notification.type === 'success'
            ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
            : 'bg-red-500/20 border-red-500/30 text-red-400'
        }`}>
          <div className="flex items-center gap-3">
            {notification.type === 'success' ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            <span className="font-medium">{notification.message}</span>
            {!notification.autoDismiss && (
              <button
                onClick={() => setNotification(null)}
                className="ml-2 p-1 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

    </div>
  );
}