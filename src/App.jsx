import React, { useState, useEffect, useMemo, useRef } from 'react';
import { CheckCircle2, Gift, Plus } from 'lucide-react';
import {
  HAMPERS_CATALOG,
  CATEGORIES,
  CUSTOM_BOX_BASES,
  CUSTOM_ADDON_ITEMS,
  DEFAULT_GIFT_MESSAGES,
  HERO_SLIDES
} from './data/catalogData';
import { formatINR } from './utils/formatters';

import OpeningCurtain from './components/OpeningCurtain';
import Header from './components/Header';
import HeroSlideshow from './components/HeroSlideshow';
import CustomHamperBuilder from './components/CustomHamperBuilder';
import ProductDetailPage from './components/ProductDetailPage';
import AdminDatabaseDashboard from './components/AdminDatabaseDashboard';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import RazorpayModal from './components/RazorpayModal';
import {
  CustomerAuthModal,
  CustomerProfileModal,
  MyOrdersModal
} from './components/CustomerAccountModals';
import {
  OwnerLoginModal,
  OrderConfirmationModal
} from './components/OwnerAndReceiptModals';
import AiConciergeChat from './components/AiConciergeChat';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const CUSTOMERS_STORAGE_KEY = 'baskea_customers_v1';

export default function App() {
  const [orders, setOrders] = useState([]);
  const [dbLoading, setDbLoading] = useState(true);

  const [customerProfile, setCustomerProfile] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    address: '',
    city: '',
    pincode: ''
  });
  const [authError, setAuthError] = useState('');
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
  const [myOrdersModalOpen, setMyOrdersModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileEditForm, setProfileEditForm] = useState({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    pincode: ''
  });
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [isPhoneVerified, setIsPhoneVerified] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);

  const [activeView, setActiveView] = useState('storefront');
  const [isOwnerAuthenticated, setIsOwnerAuthenticated] = useState(false);
  const [ownerLoginModalOpen, setOwnerLoginModalOpen] = useState(false);
  const [ownerAuthForm, setOwnerAuthForm] = useState({ email: '', password: '' });
  const [ownerAuthError, setOwnerAuthError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Hampers');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProductPage, setSelectedProductPage] = useState(null);
  const [pdpQuantity, setPdpQuantity] = useState(1);
  const [pdpSelectedAddons, setPdpSelectedAddons] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [, setPolicyModal] = useState(null);
  const [toastNotification, setToastNotification] = useState(null);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'model',
      text: 'Namaste! Welcome to Báskea. Looking for a luxury hamper for a wedding, birthday, festive celebration, or corporate gift? Tell me your occasion and budget, and I will curate the perfect box for you.',
      recommendedIds: []
    }
  ]);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (isChatOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatOpen, isChatLoading]);

  const handleSendChatMessage = async (customText) => {
    const query = (customText ?? chatInput).trim();
    if (!query || isChatLoading) return;

    const updatedHistory = [...chatMessages, { role: 'user', text: query, recommendedIds: [] }];
    setChatMessages(updatedHistory);
    if (!customText) setChatInput('');
    setIsChatLoading(true);

    const catalogSummary = HAMPERS_CATALOG.map(
      (h) =>
        `ID: ${h.id} | Name: ${h.name} | Price: ₹${h.price} | Category: ${h.category} | Contents: ${h.contents.join(', ')}`
    ).join('\n');

    const systemPrompt = `You are the warm, refined AI Gifting Concierge for Báskea (an artisanal luxury hamper brand based in New Delhi, India).
Store details:
- Free insured Pan-India shipping on orders above ₹2,499 (₹149 below that).
- Every hamper includes a complimentary wax-sealed handwritten or default gift card.
- Customers can also build a custom box in the "Make Your Own Hamper" tab.
- Customer care phone: +91 8744882217 | Email: concierge@baskea.in.
- Payment methods: Razorpay (UPI, Cards, NetBanking) and Cash on Delivery.

Available Hampers Catalog:
${catalogSummary}

Guidelines:
- Keep responses concise (2–4 sentences), helpful, and warm.
- Recommend specific hampers from the catalog with their exact INR prices when relevant.
- Whenever you recommend specific hamper(s) from the catalog above, end your reply with a single line formatted exactly like: RECOMMENDED_IDS: bsk-01, bsk-03 (using only valid IDs from the catalog, or omit if none apply).`;

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const contents = updatedHistory.map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));

    const payload = {
      contents,
      systemInstruction: {
        parts: [{ text: systemPrompt }]
      }
    };

    try {
      let response = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        response = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (response.ok) break;
        await new Promise((r) => setTimeout(r, 1000 * Math.pow(2, attempt)));
      }

      if (!response || !response.ok) {
        throw new Error('Concierge temporarily unavailable');
      }

      const data = await response.json();
      const rawReply =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        'I would love to help you pick a hamper! Explore our Royal Saffron & Pistachio Trunk (₹3,499) or reach our studio at +91 8744882217.';

      let cleanText = rawReply;
      let recommendedIds = [];
      const recMatch = rawReply.match(/RECOMMENDED_IDS:\s*([a-z0-9,\s-]+)/i);
      if (recMatch) {
        recommendedIds = recMatch[1]
          .split(',')
          .map((id) => id.trim())
          .filter((id) => HAMPERS_CATALOG.some((h) => h.id === id));
        cleanText = rawReply.replace(/RECOMMENDED_IDS:.*$/im, '').trim();
      }

      setChatMessages((prev) => [
        ...prev,
        { role: 'model', text: cleanText, recommendedIds }
      ]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: 'Our AI Concierge is catching its breath! You can browse our bestselling Royal Saffron & Pistachio Trunk (₹3,499) below or call our New Delhi studio at +91 8744882217.',
          recommendedIds: ['bsk-01']
        }
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isSlidePaused, setIsSlidePaused] = useState(false);
  const hoverCooldownRef = useRef(0);

  const [curtainOpen, setCurtainOpen] = useState(false);
  const [curtainPulling, setCurtainPulling] = useState(false);

  const handleCurtainReveal = () => {
    if (curtainPulling || curtainOpen) return;
    setCurtainPulling(true);
    setTimeout(() => {
      setCurtainOpen(true);
    }, 350);
  };

  const triggerHoverSlide = (nextIdx) => {
    const now = Date.now();
    if (now - hoverCooldownRef.current < 320) return;
    hoverCooldownRef.current = now;
    setCurrentSlide(nextIdx);
  };

  const [selectedCustomBox, setSelectedCustomBox] = useState(CUSTOM_BOX_BASES[0]);
  const [selectedCustomAddons, setSelectedCustomAddons] = useState([
    CUSTOM_ADDON_ITEMS[0].id,
    CUSTOM_ADDON_ITEMS[1].id,
    CUSTOM_ADDON_ITEMS[2].id
  ]);
  const [customHamperTitle, setCustomHamperTitle] = useState('My Bespoke Báskea Trunk');

  const [cart, setCart] = useState([{ product: HAMPERS_CATALOG[0], quantity: 1 }]);
  const [giftMessageMode, setGiftMessageMode] = useState('default');
  const [selectedDefaultMessage, setSelectedDefaultMessage] = useState(DEFAULT_GIFT_MESSAGES[0]);
  const [giftMessage, setGiftMessage] = useState(DEFAULT_GIFT_MESSAGES[0]);
  const [customerForm, setCustomerForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    pincode: '',
    paymentMethod: 'RAZORPAY'
  });
  const [formError, setFormError] = useState('');
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  const [razorpayModalOpen, setRazorpayModalOpen] = useState(false);
  const [razorpayTab, setRazorpayTab] = useState('upi');
  const [upiId, setUpiId] = useState('customer@okicici');
  const [cardDetails, setCardDetails] = useState({
    number: '4111 •••• •••• 1111',
    expiry: '09/29',
    cvv: '842',
    name: ''
  });
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const [completedOrder, setCompletedOrder] = useState(null);

  const [adminSearch, setAdminSearch] = useState('');
  const [adminStatusFilter, setAdminStatusFilter] = useState('ALL');

  useEffect(() => {
    if (isSlidePaused || activeView !== 'storefront') return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isSlidePaused, activeView]);

  useEffect(() => {
    if (otpTimer <= 0) return;
    const countdown = setInterval(() => {
      setOtpTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(countdown);
  }, [otpTimer]);

  const fetchOrders = async () => {
    try {
      setDbLoading(true);
      const res = await fetch(`${API_URL}/api/orders`);
      if (!res.ok) throw new Error('Failed to fetch orders');
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.orders || [];
      list.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
      setOrders(list);
    } catch (error) {
      console.error('Error loading orders from API:', error);
    } finally {
      setDbLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const showToast = (message) => {
    setToastNotification(message);
    setTimeout(() => {
      setToastNotification(null);
    }, 3400);
  };

  const readStoredCustomers = () => {
    try {
      return JSON.parse(localStorage.getItem(CUSTOMERS_STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  };

  const writeStoredCustomers = (map) => {
    try {
      localStorage.setItem(CUSTOMERS_STORAGE_KEY, JSON.stringify(map));
    } catch (err) {
      console.error('Could not save customer profile locally:', err);
    }
  };

  const handleSendSignupOtp = () => {
    setAuthError('');
    const cleanPhone = authForm.phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      setAuthError('Please enter a valid 10-digit Indian mobile number first.');
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setOtpSent(true);
    setOtpInput('');
    setIsPhoneVerified(false);
    setOtpTimer(30);
    showToast(`SMS OTP ${code} sent to +91 ${cleanPhone}`);
  };

  const handleVerifySignupOtp = () => {
    setAuthError('');
    if (otpInput.trim().length !== 6) {
      setAuthError('Please enter the 6-digit OTP sent to your mobile.');
      return;
    }
    if (otpInput.trim() === generatedOtp) {
      setIsPhoneVerified(true);
      setOtpSent(false);
      showToast('Mobile number verified via OTP!');
    } else {
      setAuthError('Invalid OTP. Please check the 6-digit code and try again.');
    }
  };

  const handleCustomerAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');

    const normalizedEmail = authForm.email.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (authForm.password.trim().length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }

    setIsAuthSubmitting(true);
    try {
      const storedCustomers = readStoredCustomers();
      const existingProfile = storedCustomers[normalizedEmail];

      if (authMode === 'signup') {
        if (!authForm.fullName.trim()) {
          setAuthError('Please enter your full name.');
          setIsAuthSubmitting(false);
          return;
        }
        const cleanPhone = authForm.phone.replace(/\D/g, '');
        if (cleanPhone.length !== 10) {
          setAuthError('Please enter a valid 10-digit Indian mobile number.');
          setIsAuthSubmitting(false);
          return;
        }
        if (!isPhoneVerified) {
          setAuthError('Please verify your mobile number using the 6-digit OTP.');
          setIsAuthSubmitting(false);
          return;
        }
        if (existingProfile) {
          setAuthError('An account with this email already exists. Please log in.');
          setIsAuthSubmitting(false);
          return;
        }

        const newProfile = {
          fullName: authForm.fullName.trim(),
          email: normalizedEmail,
          phone: cleanPhone,
          phoneVerified: true,
          password: authForm.password.trim(),
          address: authForm.address.trim(),
          city: authForm.city.trim(),
          pincode: authForm.pincode.replace(/\D/g, ''),
          createdAt: new Date().toISOString()
        };

        storedCustomers[normalizedEmail] = newProfile;
        writeStoredCustomers(storedCustomers);
        setCustomerProfile(newProfile);
        setCustomerForm((prev) => ({
          ...prev,
          fullName: newProfile.fullName,
          email: newProfile.email,
          phone: newProfile.phone,
          address: newProfile.address || prev.address,
          city: newProfile.city || prev.city,
          pincode: newProfile.pincode || prev.pincode
        }));
        setAuthModalOpen(false);
        showToast(`Welcome to Báskea, ${newProfile.fullName}!`);
      } else {
        if (!existingProfile) {
          setAuthError('No account found with this email. Please create an account.');
          setIsAuthSubmitting(false);
          return;
        }
        if (existingProfile.password !== authForm.password.trim()) {
          setAuthError('Incorrect password. Please try again.');
          setIsAuthSubmitting(false);
          return;
        }

        setCustomerProfile(existingProfile);
        setCustomerForm((prev) => ({
          ...prev,
          fullName: existingProfile.fullName || prev.fullName,
          email: existingProfile.email || prev.email,
          phone: existingProfile.phone || prev.phone,
          address: existingProfile.address || prev.address,
          city: existingProfile.city || prev.city,
          pincode: existingProfile.pincode || prev.pincode
        }));
        setAuthModalOpen(false);
        showToast(`Welcome back, ${existingProfile.fullName}!`);
      }
    } catch (err) {
      console.error('Customer auth error:', err);
      setAuthError('Unable to process account request. Please try again.');
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleCustomerLogout = () => {
    setCustomerProfile(null);
    setAccountDropdownOpen(false);
    setProfileModalOpen(false);
    showToast('Signed out of your Báskea account');
  };

  const openCustomerProfileModal = () => {
    if (!customerProfile) return;
    setProfileEditForm({
      fullName: customerProfile.fullName || '',
      phone: customerProfile.phone || '',
      address: customerProfile.address || '',
      city: customerProfile.city || '',
      pincode: customerProfile.pincode || ''
    });
    setAccountDropdownOpen(false);
    setProfileModalOpen(true);
  };

  const handleSaveCustomerProfile = async (e) => {
    e.preventDefault();
    if (!customerProfile) return;
    if (!profileEditForm.fullName.trim()) {
      showToast('Full name cannot be empty.');
      return;
    }
    const cleanPhone = profileEditForm.phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      showToast('Please enter a valid 10-digit mobile number.');
      return;
    }

    setIsSavingProfile(true);
    try {
      const updatedProfile = {
        ...customerProfile,
        fullName: profileEditForm.fullName.trim(),
        phone: cleanPhone,
        address: profileEditForm.address.trim(),
        city: profileEditForm.city.trim(),
        pincode: profileEditForm.pincode.replace(/\D/g, ''),
        updatedAt: new Date().toISOString()
      };
      const storedCustomers = readStoredCustomers();
      storedCustomers[customerProfile.email] = updatedProfile;
      writeStoredCustomers(storedCustomers);
      setCustomerProfile(updatedProfile);
      setCustomerForm((prev) => ({
        ...prev,
        fullName: updatedProfile.fullName,
        phone: updatedProfile.phone,
        address: updatedProfile.address,
        city: updatedProfile.city,
        pincode: updatedProfile.pincode
      }));
      setProfileModalOpen(false);
      showToast('Customer profile updated!');
    } catch (err) {
      console.error('Error updating profile:', err);
      showToast('Could not save profile changes.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleOwnerLoginSubmit = (e) => {
    e.preventDefault();
    setOwnerAuthError('');
    const emailInput = ownerAuthForm.email.trim().toLowerCase();
    const passInput = ownerAuthForm.password.trim();
    if (emailInput === 'admin@baskea.in' && passInput === 'baskea2026') {
      setIsOwnerAuthenticated(true);
      setOwnerLoginModalOpen(false);
      setActiveView('admin');
      setOwnerAuthForm({ email: '', password: '' });
      showToast('Authenticated into Báskea Owner Workspace');
    } else {
      setOwnerAuthError('Invalid owner credentials. Use the demo credentials below.');
    }
  };

  const handleOwnerLogout = () => {
    setIsOwnerAuthenticated(false);
    setActiveView('storefront');
    showToast('Exited Owner Portal — Returned to Client Storefront');
  };

  const customerOrders = useMemo(() => {
    if (!customerProfile) return [];
    return orders.filter(
      (o) =>
        (o.email || '').toLowerCase() === customerProfile.email.toLowerCase() ||
        (o.phone && o.phone === customerProfile.phone)
    );
  }, [orders, customerProfile]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  );

  const freeShippingThreshold = 2499;
  const shippingFee = cartSubtotal >= freeShippingThreshold || cartSubtotal === 0 ? 0 : 149;
  const orderTotal = cartSubtotal + shippingFee;
  const amountToFreeShipping = Math.max(0, freeShippingThreshold - cartSubtotal);

  const openProductDetailPage = (product) => {
    setSelectedProductPage(product);
    setPdpQuantity(1);
    setPdpSelectedAddons([]);
    setActiveView('storefront');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const togglePdpAddon = (addonId) => {
    setPdpSelectedAddons((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const addToCart = (product, quantity = 1) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex((i) => i.product.id === product.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity
        };
        return updated;
      }
      return [...prev, { product, quantity }];
    });
    showToast(`Added "${product.name}" to your gift bag`);
  };

  const updateCartQty = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleSelectCategoryTab = (category, shouldScroll = true) => {
    setSelectedProductPage(null);
    setActiveView('storefront');
    setSelectedCategory(category);
    if (shouldScroll) {
      setTimeout(() => {
        document
          .getElementById('curated-collection')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const doesHamperMatchCategory = (hamper, category) => {
    if (category === 'All Hampers') return true;
    if (category === 'Festive')
      return hamper.category === 'Festive & Diwali' || hamper.category === 'Festive';
    if (category === 'Birthday')
      return (
        hamper.category === 'Birthday & Anniversary' || hamper.category === 'Birthday'
      );
    if (category === 'Corporate Gifting')
      return (
        hamper.category === 'Corporate Luxe' ||
        hamper.category === 'Corporate Gifting'
      );
    if (category === 'Wedding & Trousseau')
      return (
        hamper.category === 'Wedding & Trousseau' ||
        hamper.id === 'bsk-08' ||
        hamper.id === 'bsk-04'
      );
    return hamper.category === category;
  };

  const categoryCounts = useMemo(() => {
    const counts = {};
    CATEGORIES.forEach((cat) => {
      if (cat === 'Make Your Own Hamper') {
        counts[cat] = CUSTOM_ADDON_ITEMS.length;
      } else {
        counts[cat] = HAMPERS_CATALOG.filter((h) =>
          doesHamperMatchCategory(h, cat)
        ).length;
      }
    });
    return counts;
  }, []);

  const filteredHampers = useMemo(() => {
    return HAMPERS_CATALOG.filter((item) => {
      const matchesCategory = doesHamperMatchCategory(item, selectedCategory);
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.contents.some((c) => c.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const customHamperTotal = useMemo(() => {
    const addonsSum = CUSTOM_ADDON_ITEMS.filter((a) =>
      selectedCustomAddons.includes(a.id)
    ).reduce((sum, item) => sum + item.price, 0);
    return selectedCustomBox.price + addonsSum;
  }, [selectedCustomBox, selectedCustomAddons]);

  const toggleCustomAddon = (addonId) => {
    setSelectedCustomAddons((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const handleAddCustomHamperToCart = () => {
    if (selectedCustomAddons.length === 0) {
      showToast('Please select at least 1 artisanal item for your hamper');
      return;
    }
    const chosenItems = CUSTOM_ADDON_ITEMS.filter((a) =>
      selectedCustomAddons.includes(a.id)
    );
    const customProduct = {
      id: `custom-${Date.now()}`,
      name: customHamperTitle.trim() || 'My Bespoke Báskea Hamper',
      tagline: `Custom curated in ${selectedCustomBox.name}`,
      price: customHamperTotal,
      originalPrice: Math.round(customHamperTotal * 1.12),
      category: 'Make Your Own Hamper',
      badge: 'Custom Curated',
      weight: `${(0.6 + chosenItems.length * 0.25).toFixed(1)} kg`,
      accentGradient: 'from-[#1B3B2B] via-[#2C5540] to-[#46755C]',
      iconAccent: '#C5A059',
      contents: [selectedCustomBox.name, ...chosenItems.map((i) => i.name)]
    };
    addToCart(customProduct, 1);
    setIsCartOpen(true);
  };

  const handleProceedToPayment = (e) => {
    e.preventDefault();
    setFormError('');

    if (cart.length === 0) {
      setFormError('Your gift bag is currently empty.');
      return;
    }
    if (!customerForm.fullName.trim()) {
      setFormError('Please enter recipient / customer full name.');
      return;
    }
    if (!customerForm.email.trim() || !customerForm.email.includes('@')) {
      setFormError('Please enter a valid email address for order confirmation.');
      return;
    }
    const cleanPhone = customerForm.phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!customerForm.address.trim() || !customerForm.city.trim()) {
      setFormError('Please provide the complete delivery address and city.');
      return;
    }
    const cleanPin = customerForm.pincode.replace(/\D/g, '');
    if (cleanPin.length !== 6) {
      setFormError('Please enter a valid 6-digit Indian PIN code.');
      return;
    }

    if (customerForm.paymentMethod === 'RAZORPAY') {
      setCardDetails((prev) => ({ ...prev, name: customerForm.fullName.toUpperCase() }));
      setRazorpayModalOpen(true);
    } else {
      finalizeOrderInDatabase({
        paymentStatus: 'COD_PENDING',
        razorpayOrderId: 'COD_DIRECT',
        razorpayPaymentId: 'N/A',
        paymentChannel: 'Cash on Delivery'
      });
    }
  };

  const handleRazorpaySuccess = () => {
    setIsProcessingPayment(true);
    setTimeout(async () => {
      const randomRzpOrder =
        'order_' + Math.random().toString(36).substring(2, 11).toUpperCase();
      const randomRzpPayment =
        'pay_' + Math.random().toString(36).substring(2, 12).toUpperCase();

      const channelLabel =
        razorpayTab === 'upi'
          ? `Razorpay UPI (${upiId || 'QR'})`
          : razorpayTab === 'card'
          ? 'Razorpay Card (•••• 1111)'
          : `Razorpay NetBanking (${selectedBank})`;

      await finalizeOrderInDatabase({
        paymentStatus: 'PAID',
        razorpayOrderId: randomRzpOrder,
        razorpayPaymentId: randomRzpPayment,
        paymentChannel: channelLabel
      });

      setIsProcessingPayment(false);
      setRazorpayModalOpen(false);
    }, 1100);
  };

  const finalizeOrderInDatabase = async ({
    paymentStatus,
    razorpayOrderId,
    razorpayPaymentId,
    paymentChannel
  }) => {
    setIsSubmittingOrder(true);
    setFormError('');

    const orderNumber = `BSK-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();

    const orderRecord = {
      orderId: orderNumber,
      razorpayOrderId,
      razorpayPaymentId,
      paymentMethod: customerForm.paymentMethod,
      paymentChannel,
      paymentStatus,
      fulfillmentStatus: 'Confirmed',
      customerName: customerForm.fullName.trim(),
      email: customerForm.email.trim(),
      phone: customerForm.phone.replace(/\D/g, ''),
      address: customerForm.address.trim(),
      city: customerForm.city.trim(),
      pincode: customerForm.pincode.replace(/\D/g, ''),
      giftMessage: giftMessage.trim() || 'No gift card message',
      items: cart.map((item) => ({
        id: item.product.id,
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        lineTotal: item.product.price * item.quantity
      })),
      itemSummary: cart.map((i) => `${i.quantity}x ${i.product.name}`).join(' | '),
      subtotal: cartSubtotal,
      shippingFee,
      totalAmount: orderTotal,
      createdAt: now.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      createdAtMs: now.getTime()
    };

    try {
      console.log('Submitting order to:', `${API_URL}/api/orders`, orderRecord);
      const res = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderRecord)
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `Server returned ${res.status}`);
      }

      const savedData = await res.json();
      const createdOrder = savedData.order || savedData;

      setCompletedOrder({
        docId: createdOrder._id || createdOrder.id || orderNumber,
        ...orderRecord
      });
      setCart([]);
      setGiftMessage('');
      setIsCheckoutOpen(false);
      setIsCartOpen(false);
      await fetchOrders();
      showToast(`Order ${orderNumber} placed & saved to MongoDB!`);
    } catch (err) {
      console.error('Failed to save order to database:', err);
      setFormError(
        `Could not save order (${err.message}). Make sure your backend server is running on ${API_URL}.`
      );
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  const handleStatusChange = async (docId, newStatus) => {
    if (!docId) return;
    try {
      const res = await fetch(`${API_URL}/api/orders/${docId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fulfillmentStatus: newStatus, orderStatus: newStatus })
      });
      if (!res.ok) throw new Error('Failed to update order status');
      await fetchOrders();
      showToast(`Updated order status to "${newStatus}"`);
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const exportDatabaseCSV = () => {
    if (orders.length === 0) {
      showToast('No orders in database yet to export.');
      return;
    }

    const headers = [
      'Order ID',
      'Date & Time',
      'Customer Name',
      'Phone',
      'Email',
      'City',
      'PIN Code',
      'Address',
      'Items Ordered',
      'Gift Card Message',
      'Total Amount (INR)',
      'Payment Status',
      'Payment Channel',
      'Razorpay Order ID',
      'Razorpay Payment ID',
      'Fulfillment Status'
    ];

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = orders.map((o) =>
      [
        o.orderId,
        o.createdAt,
        o.customerName,
        o.phone,
        o.email,
        o.city,
        o.pincode,
        o.address,
        o.itemSummary,
        o.giftMessage,
        o.totalAmount,
        o.paymentStatus,
        o.paymentChannel,
        o.razorpayOrderId,
        o.razorpayPaymentId,
        o.fulfillmentStatus
      ]
        .map(escapeCsv)
        .join(',')
    );

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `Baskea_Orders_Database_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Downloaded Baskea Order Database (.CSV)');
  };

  const exportDatabaseJSON = () => {
    if (orders.length === 0) {
      showToast('No orders in database yet to export.');
      return;
    }
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(orders, null, 2));
    const link = document.createElement('a');
    link.setAttribute('href', dataStr);
    link.setAttribute(
      'download',
      `Baskea_Orders_Database_${new Date().toISOString().slice(0, 10)}.json`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Downloaded Baskea Order Database (.JSON)');
  };

  const adminMetrics = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
    const paidOrders = orders.filter((o) => o.paymentStatus === 'PAID');
    const paidRevenue = paidOrders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
    const codOrdersCount = orders.filter((o) => o.paymentStatus === 'COD_PENDING').length;
    return {
      totalOrders: orders.length,
      totalRevenue,
      paidCount: paidOrders.length,
      paidRevenue,
      codOrdersCount
    };
  }, [orders]);

  const filteredAdminOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesStatus =
        adminStatusFilter === 'ALL' ||
        (adminStatusFilter === 'PAID' && o.paymentStatus === 'PAID') ||
        (adminStatusFilter === 'COD' && o.paymentStatus === 'COD_PENDING') ||
        o.fulfillmentStatus === adminStatusFilter;

      const q = adminSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (o.orderId || '').toLowerCase().includes(q) ||
        (o.customerName || '').toLowerCase().includes(q) ||
        (o.phone || '').includes(q) ||
        (o.city || '').toLowerCase().includes(q) ||
        (o.razorpayPaymentId || '').toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [orders, adminStatusFilter, adminSearch]);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F2421] font-sans selection:bg-[#1B3B2B] selection:text-[#FAF7F2]">
      <OpeningCurtain
        curtainOpen={curtainOpen}
        curtainPulling={curtainPulling}
        onReveal={handleCurtainReveal}
      />

      {toastNotification && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#1B3B2B] text-[#FAF7F2] px-5 py-3.5 rounded-xl shadow-2xl border border-[#C5A059]/40 flex items-center gap-3 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-[#C5A059] shrink-0" />
          <span className="text-sm font-medium">{toastNotification}</span>
        </div>
      )}

      <Header
        activeView={activeView}
        setActiveView={setActiveView}
        isOwnerAuthenticated={isOwnerAuthenticated}
        handleOwnerLogout={handleOwnerLogout}
        selectedCategory={selectedCategory}
        handleSelectCategoryTab={handleSelectCategoryTab}
        categoryCounts={categoryCounts}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        customerProfile={customerProfile}
        accountDropdownOpen={accountDropdownOpen}
        setAccountDropdownOpen={setAccountDropdownOpen}
        openCustomerProfileModal={openCustomerProfileModal}
        setMyOrdersModalOpen={setMyOrdersModalOpen}
        customerOrdersCount={customerOrders.length}
        handleCustomerLogout={handleCustomerLogout}
        openLoginModal={() => {
          setAuthMode('login');
          setAuthError('');
          setAuthModalOpen(true);
        }}
        setIsCartOpen={setIsCartOpen}
        cartCount={cartCount}
      />

      {activeView === 'storefront' || !isOwnerAuthenticated ? (
        selectedProductPage ? (
          <ProductDetailPage
            product={selectedProductPage}
            onBack={() => setSelectedProductPage(null)}
            pdpQuantity={pdpQuantity}
            setPdpQuantity={setPdpQuantity}
            pdpSelectedAddons={pdpSelectedAddons}
            togglePdpAddon={togglePdpAddon}
            giftMessageMode={giftMessageMode}
            setGiftMessageMode={setGiftMessageMode}
            selectedDefaultMessage={selectedDefaultMessage}
            setSelectedDefaultMessage={setSelectedDefaultMessage}
            giftMessage={giftMessage}
            setGiftMessage={setGiftMessage}
            addToCart={addToCart}
            setIsCartOpen={setIsCartOpen}
          />
        ) : (
          <main>
            <HeroSlideshow
              currentSlide={currentSlide}
              setCurrentSlide={setCurrentSlide}
              setIsSlidePaused={setIsSlidePaused}
              triggerHoverSlide={triggerHoverSlide}
              handleSelectCategoryTab={handleSelectCategoryTab}
              addToCart={addToCart}
            />

            <section
              id="curated-collection"
              className="scroll-mt-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#9E7B36]">
                    {selectedCategory === 'All Hampers'
                      ? 'The Signature Collection'
                      : `Category • ${selectedCategory}`}
                  </span>
                  <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#1B3B2B] mt-1">
                    {selectedCategory === 'Make Your Own Hamper'
                      ? 'Make Your Own Bespoke Hamper'
                      : selectedCategory === 'All Hampers'
                      ? 'Curated Gift Hampers & Keepsake Boxes'
                      : `${selectedCategory} Hampers & Keepsakes`}
                  </h2>
                </div>

                {selectedCategory !== 'All Hampers' && (
                  <button
                    onClick={() => setSelectedCategory('All Hampers')}
                    className="self-start md:self-auto text-xs font-semibold text-[#1B3B2B] underline decoration-[#C5A059] underline-offset-4 hover:text-[#8E6D2F]"
                  >
                    View All {HAMPERS_CATALOG.length} Hampers
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-8">
                {CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition border ${
                        isActive
                          ? 'bg-[#1B3B2B] text-[#FAF7F2] border-[#1B3B2B] shadow-2xs'
                          : 'bg-white text-[#3B403D] border-[#E0D7C3] hover:border-[#1B3B2B]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              {selectedCategory === 'Make Your Own Hamper' ? (
                <CustomHamperBuilder
                  selectedCustomBox={selectedCustomBox}
                  setSelectedCustomBox={setSelectedCustomBox}
                  selectedCustomAddons={selectedCustomAddons}
                  toggleCustomAddon={toggleCustomAddon}
                  customHamperTitle={customHamperTitle}
                  setCustomHamperTitle={setCustomHamperTitle}
                  customHamperTotal={customHamperTotal}
                  handleAddCustomHamperToCart={handleAddCustomHamperToCart}
                />
              ) : filteredHampers.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#E5DEC9] p-12 text-center">
                  <p className="font-serif-editorial text-2xl text-[#1B3B2B]">
                    No hampers match your search criteria.
                  </p>
                  <button
                    onClick={() => {
                      setSelectedCategory('All Hampers');
                      setSearchQuery('');
                    }}
                    className="mt-4 bg-[#1B3B2B] text-white px-5 py-2.5 rounded-full text-sm font-semibold"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
                  {filteredHampers.map((hamper) => (
                    <div
                      key={hamper.id}
                      className="group bg-white rounded-2xl border border-[#E6DEC8] overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-xl hover:border-[#C5A059] transition duration-300"
                    >
                      <div>
                        <div
                          onClick={() => openProductDetailPage(hamper)}
                          className={`relative h-52 bg-gradient-to-br ${hamper.accentGradient} p-5 flex flex-col justify-between cursor-pointer overflow-hidden`}
                        >
                          <div className="flex items-center justify-between z-10">
                            <span className="bg-[#FAF7F2]/95 text-[#1B3B2B] text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">
                              {hamper.badge}
                            </span>
                            <span className="text-[11px] font-medium text-white/85 bg-black/25 px-2.5 py-0.5 rounded-full">
                              {hamper.weight}
                            </span>
                          </div>

                          <div className="my-auto flex flex-col items-center justify-center transform group-hover:scale-105 transition duration-300">
                            <Gift
                              className="w-14 h-14 opacity-90"
                              style={{ color: hamper.iconAccent }}
                              strokeWidth={1.3}
                            />
                            <span className="text-[10px] uppercase tracking-[0.22em] text-white/80 mt-2 font-medium">
                              {hamper.category}
                            </span>
                          </div>

                          <div className="text-center">
                            <span className="inline-block text-[11px] font-semibold text-white/95 underline decoration-[#C5A059] underline-offset-4">
                              View Details & Customize ({hamper.contents.length} Items)
                            </span>
                          </div>
                        </div>

                        <div className="p-5">
                          <h3
                            onClick={() => openProductDetailPage(hamper)}
                            className="font-serif-editorial text-xl font-bold text-[#1B3B2B] leading-snug cursor-pointer group-hover:text-[#8E6D2F] transition"
                          >
                            {hamper.name}
                          </h3>
                          <p className="text-xs text-[#5E6360] mt-1.5 line-clamp-2 leading-relaxed">
                            {hamper.tagline}
                          </p>

                          <div className="mt-3.5 pt-3 border-t border-[#F0EAE0] space-y-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8E6D2F] block">
                              Inside This Hamper:
                            </span>
                            <ul className="text-xs text-[#3E4340] space-y-1">
                              {hamper.contents.slice(0, 2).map((item, idx) => (
                                <li key={idx} className="flex items-start gap-1.5 truncate">
                                  <span className="text-[#C5A059] font-bold">•</span>
                                  <span className="truncate">{item}</span>
                                </li>
                              ))}
                              {hamper.contents.length > 2 && (
                                <li
                                  onClick={() => openProductDetailPage(hamper)}
                                  className="text-[11px] font-semibold text-[#1B3B2B] cursor-pointer hover:underline pl-3"
                                >
                                  + {hamper.contents.length - 2} more artisanal items...
                                </li>
                              )}
                            </ul>
                          </div>
                        </div>
                      </div>

                      <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-2">
                        <div>
                          <span className="text-xs text-[#8D8980] line-through block">
                            {formatINR(hamper.originalPrice)}
                          </span>
                          <span className="text-lg font-bold text-[#1B3B2B]">
                            {formatINR(hamper.price)}
                          </span>
                        </div>

                        <button
                          onClick={() => addToCart(hamper)}
                          className="bg-[#1B3B2B] hover:bg-[#29553F] text-[#FAF7F2] text-xs font-semibold px-4 py-2.5 rounded-full transition flex items-center gap-1.5 shadow-sm"
                        >
                          <Plus className="w-3.5 h-3.5 text-[#C5A059]" />
                          Add to Bag
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section
              id="corporate-concierge-banner"
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16"
            >
              <div className="bg-[#1B3B2B] rounded-3xl p-8 sm:p-12 text-[#FAF7F2] flex flex-col lg:flex-row items-center justify-between gap-8 border border-[#C5A059]/40">
                <div className="space-y-3 max-w-2xl">
                  <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#C5A059]">
                    Báskea Concierge • Corporate & Weddings
                  </span>
                  <h2 className="font-serif-editorial text-3xl sm:text-4xl font-bold">
                    Planning Bulk Festive Hampers or Wedding Trousseau Trunks?
                  </h2>
                  <p className="text-sm text-[#D7DFDA] leading-relaxed">
                    Custom brand sleeves, gold-embossed ribbons, and multi-address Pan-India
                    doorstep dispatch with GST invoicing.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 shrink-0">
                  <button
                    onClick={() => setPolicyModal('contact')}
                    className="bg-[#C5A059] hover:bg-[#D5B16B] text-[#1B3B2B] font-bold text-sm px-6 py-3.5 rounded-full transition"
                  >
                    Request Corporate Catalogue
                  </button>
                </div>
              </div>
            </section>
          </main>
        )
      ) : (
        <AdminDatabaseDashboard
          adminMetrics={adminMetrics}
          exportDatabaseCSV={exportDatabaseCSV}
          exportDatabaseJSON={exportDatabaseJSON}
          adminSearch={adminSearch}
          setAdminSearch={setAdminSearch}
          adminStatusFilter={adminStatusFilter}
          setAdminStatusFilter={setAdminStatusFilter}
          dbLoading={dbLoading}
          filteredAdminOrders={filteredAdminOrders}
          handleStatusChange={handleStatusChange}
          setActiveView={setActiveView}
        />
      )}

      <Footer
        setActiveView={setActiveView}
        setSelectedCategory={setSelectedCategory}
        setSelectedProductPage={setSelectedProductPage}
        setPolicyModal={setPolicyModal}
        isOwnerAuthenticated={isOwnerAuthenticated}
        openOwnerLogin={() => {
          setOwnerAuthError('');
          setOwnerLoginModalOpen(true);
        }}
      />

      <OwnerLoginModal
        isOpen={ownerLoginModalOpen}
        onClose={() => setOwnerLoginModalOpen(false)}
        onSubmit={handleOwnerLoginSubmit}
        ownerAuthError={ownerAuthError}
        ownerAuthForm={ownerAuthForm}
        setOwnerAuthForm={setOwnerAuthForm}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        cartCount={cartCount}
        cartSubtotal={cartSubtotal}
        freeShippingThreshold={freeShippingThreshold}
        shippingFee={shippingFee}
        orderTotal={orderTotal}
        amountToFreeShipping={amountToFreeShipping}
        updateCartQty={updateCartQty}
        removeFromCart={removeFromCart}
        giftMessageMode={giftMessageMode}
        setGiftMessageMode={setGiftMessageMode}
        selectedDefaultMessage={selectedDefaultMessage}
        setSelectedDefaultMessage={setSelectedDefaultMessage}
        giftMessage={giftMessage}
        setGiftMessage={setGiftMessage}
        onProceedCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onSubmit={handleProceedToPayment}
        formError={formError}
        customerForm={customerForm}
        setCustomerForm={setCustomerForm}
        cart={cart}
        giftMessage={giftMessage}
        giftMessageMode={giftMessageMode}
        cartSubtotal={cartSubtotal}
        shippingFee={shippingFee}
        orderTotal={orderTotal}
        isSubmittingOrder={isSubmittingOrder}
      />

      <CustomerAuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        authMode={authMode}
        setAuthMode={setAuthMode}
        authError={authError}
        setAuthError={setAuthError}
        authForm={authForm}
        setAuthForm={setAuthForm}
        isPhoneVerified={isPhoneVerified}
        setIsPhoneVerified={setIsPhoneVerified}
        otpSent={otpSent}
        setOtpSent={setOtpSent}
        otpTimer={otpTimer}
        handleSendSignupOtp={handleSendSignupOtp}
        generatedOtp={generatedOtp}
        otpInput={otpInput}
        setOtpInput={setOtpInput}
        handleVerifySignupOtp={handleVerifySignupOtp}
        isAuthSubmitting={isAuthSubmitting}
        handleCustomerAuthSubmit={handleCustomerAuthSubmit}
      />

      <CustomerProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        customerProfile={customerProfile}
        customerOrdersCount={customerOrders.length}
        onOpenOrders={() => {
          setProfileModalOpen(false);
          setMyOrdersModalOpen(true);
        }}
        profileEditForm={profileEditForm}
        setProfileEditForm={setProfileEditForm}
        handleSaveCustomerProfile={handleSaveCustomerProfile}
        isSavingProfile={isSavingProfile}
        handleCustomerLogout={handleCustomerLogout}
      />

      <MyOrdersModal
        isOpen={myOrdersModalOpen}
        onClose={() => setMyOrdersModalOpen(false)}
        customerProfile={customerProfile}
        customerOrders={customerOrders}
      />

      <RazorpayModal
        isOpen={razorpayModalOpen}
        onClose={() => setRazorpayModalOpen(false)}
        customerForm={customerForm}
        orderTotal={orderTotal}
        razorpayTab={razorpayTab}
        setRazorpayTab={setRazorpayTab}
        upiId={upiId}
        setUpiId={setUpiId}
        cardDetails={cardDetails}
        setCardDetails={setCardDetails}
        selectedBank={selectedBank}
        setSelectedBank={setSelectedBank}
        isProcessingPayment={isProcessingPayment}
        onSuccess={handleRazorpaySuccess}
      />

      <OrderConfirmationModal
        completedOrder={completedOrder}
        onClose={() => setCompletedOrder(null)}
        isOwnerAuthenticated={isOwnerAuthenticated}
        onOpenOwnerPortal={() => {
          setCompletedOrder(null);
          setActiveView('admin');
        }}
      />

      <AiConciergeChat
        isChatOpen={isChatOpen}
        setIsChatOpen={setIsChatOpen}
        chatMessages={chatMessages}
        isChatLoading={isChatLoading}
        chatEndRef={chatEndRef}
        chatInput={chatInput}
        setChatInput={setChatInput}
        handleSendChatMessage={handleSendChatMessage}
        openProductDetailPage={openProductDetailPage}
        addToCart={addToCart}
      />
    </div>
  );
}
