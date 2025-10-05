'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import AcademyClassForm from '../components/AcademyClassForm';
import { motion } from 'framer-motion';
import { Sparkles, ArrowLeft } from 'lucide-react';

type ClassType = 'braiding' | 'wig' | null;

interface AcademySettings {
  braidingClass: {
    totalFee: number;
    depositAmount: number;
    duration: string;
    classCapacity: number;
    timeSlots: string;
    availableDates: string[];
  };
  wigClass: {
    fullPackage: {
      totalFee: number;
      depositAmount: number;
      duration: string;
    };
    installationOnly: {
      totalFee: number;
      depositAmount: number;
      duration: string;
    };
    availableDates: string[];
    classCapacity: number;
    timeSlots: string;
  };
  location: string;
  contactInfo: {
    phone: string;
    email: string;
  };
}

export default function AcademyPage() {
  const [selectedClass, setSelectedClass] = useState<ClassType>(null);
  const [showForm, setShowForm] = useState(false);
  const [settings, setSettings] = useState<AcademySettings | null>(null);
  const [loadingSettings, setLoadingSettings] = useState(true);

  // Fetch academy settings
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch('/api/academy-class/settings');
        if (response.ok) {
          const data = await response.json();
          setSettings(data);
        } else {
          console.error('Failed to fetch academy settings');
        }
      } catch (error) {
        console.error('Error fetching academy settings:', error);
      } finally {
        setLoadingSettings(false);
      }
    };

    fetchSettings();
  }, []);

  const handleClassSelect = (classType: ClassType) => {
    setSelectedClass(classType);
    setShowForm(false);
    // Scroll to top smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToClasses = () => {
    setSelectedClass(null);
    setShowForm(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShowForm = () => {
    setShowForm(true);
    setTimeout(() => {
      document.getElementById('registration-form')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <div className="flex flex-col min-h-screen bg-black text-white bg-glossy">
      {/* Font imports */}
      <div 
        dangerouslySetInnerHTML={{
          __html: `
            <link rel="preconnect" href="https://fonts.googleapis.com">
            <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
            <link href="https://fonts.googleapis.com/css2?family=Noto+Serif+Display:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet">
            <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&display=swap" rel="stylesheet">
          `
        }}
      />
      
      {/* Hero Header Section */}
      <header className="relative w-full min-h-[70vh] flex items-center justify-center">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/images/profile2.png" 
            alt="Hair Engineer Academy Background" 
            fill
            className="object-cover object-center"
            priority
          />
          <div className="absolute inset-0 bg-black bg-opacity-70"></div>
        </div>
        
        <div className="absolute bottom-[10px] w-full flex flex-col items-center justify-center text-center px-7 z-10">
          <motion.p 
            className="tagline text-sm mb-2 text-white/90 font-['Cormorant_Garamond'] italic"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            Master Your Craft
          </motion.p>
          <motion.h1
            className="font-['Noto_Serif_Display'] text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-2"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            The Hair Engineer Academy
          </motion.h1>
          <motion.p
            className="text-sm text-gray-300 font-['Noto_Serif_Display']"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            Engineering Beauty & Confidence
          </motion.p>
        </div>
        
        <motion.div
          className="absolute top-5 right-4 text-pink-300/30 z-10"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: [0.8, 1.2, 0.8], opacity: [0, 1, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          <Sparkles size={18} />
        </motion.div>
        <motion.div
          className="absolute bottom-8 left-8 text-pink-300/30 z-10"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: [0.8, 1.2, 0.8], opacity: [0, 1, 0] }}
          transition={{ duration: 3, repeat: Infinity, delay: 1 }}
        >
          <Sparkles size={12} />
        </motion.div>
      </header>

      {/* Main Content */}
      <div className="w-full max-w-md sm:max-w-lg md:max-w-2xl lg:max-w-4xl mx-auto px-4 sm:px-6 md:px-8 py-10">
        
        {/* Class Selection Cards - Show when no class is selected */}
        {!selectedClass && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            <div className="text-center mb-10">
              <h2 className="font-['Noto_Serif_Display'] text-3xl sm:text-4xl font-bold mb-4 text-pink-300">
                Choose Your Path
              </h2>
              <p className="text-gray-300 text-sm sm:text-base">
                Select a class to view the curriculum and register
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Braid Like A Pro Card */}
              <motion.div
                className="bg-black/80 backdrop-blur-sm rounded-lg shadow-lg p-6 border border-pink-500/20 hover:border-pink-500/40 transition-all duration-300 cursor-pointer"
                whileHover={{ scale: 1.02, boxShadow: "0 8px 20px rgba(236, 72, 153, 0.4)" }}
                onClick={() => handleClassSelect('braiding')}
              >
                <h3 className="font-['Noto_Serif_Display'] font-bold text-2xl uppercase mb-3 tracking-wider text-pink-300">
                  ✨ BRAID LIKE A PRO
                </h3>
                <div className="h-px bg-white/10 mb-4" />
                <p className="text-sm text-gray-300 leading-relaxed mb-4">
                  The Ultimate Braiding Class
                </p>
                <p className="text-xs text-gray-400 mb-4">
                  Master all braiding techniques from knotless braids to cornrows, plus business & marketing strategies for 21st-century braiders.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Duration:</span>
                    <span className="text-pink-300 font-semibold">
                      {loadingSettings ? 'Loading...' : settings?.braidingClass.duration || '3 Weeks'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Total Fee:</span>
                    <span className="text-pink-300 font-semibold">
                      {loadingSettings ? 'Loading...' : settings?.braidingClass.totalFee ? `GHC ${settings.braidingClass.totalFee.toLocaleString()}` : 'GHC 1,500'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Deposit:</span>
                    <span className="text-pink-300 font-semibold">
                      {loadingSettings ? 'Loading...' : settings?.braidingClass.depositAmount ? `GHC ${settings.braidingClass.depositAmount.toLocaleString()}` : 'GHC 500'}
                    </span>
                  </div>
                </div>
                <button className="w-full mt-4 px-4 py-2 bg-pink-500/20 hover:bg-pink-500/30 text-pink-200 text-sm font-medium rounded-md transition-all duration-300 border border-pink-500/40">
                  View Curriculum →
                </button>
              </motion.div>

              {/* Install Like A Pro Card */}
              <motion.div
                className="bg-black/80 backdrop-blur-sm rounded-lg shadow-lg p-6 border border-pink-500/20 hover:border-pink-500/40 transition-all duration-300 cursor-pointer"
                whileHover={{ scale: 1.02, boxShadow: "0 8px 20px rgba(236, 72, 153, 0.4)" }}
                onClick={() => handleClassSelect('wig')}
              >
                <h3 className="font-['Noto_Serif_Display'] font-bold text-2xl uppercase mb-3 tracking-wider text-pink-300">
                  ✨ INSTALL LIKE A PRO
                </h3>
                <div className="h-px bg-white/10 mb-4" />
                <p className="text-sm text-gray-300 leading-relaxed mb-4">
                  The Ultimate Wig Making & Installation Class
                </p>
                <p className="text-xs text-gray-400 mb-4">
                  Master wig construction, customization & installation. Learn seamless melting techniques & styling mastery with business growth strategies.
                </p>
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Full Package:</span>
                    <span className="text-pink-300 font-semibold">
                      {loadingSettings ? 'Loading...' : settings?.wigClass.fullPackage.totalFee ? `GHC ${settings.wigClass.fullPackage.totalFee.toLocaleString()} (${settings.wigClass.fullPackage.duration})` : 'GHC 2,500 (3 Weeks)'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Installation Only:</span>
                    <span className="text-pink-300 font-semibold">
                      {loadingSettings ? 'Loading...' : settings?.wigClass.installationOnly.totalFee ? `GHC ${settings.wigClass.installationOnly.totalFee.toLocaleString()} (${settings.wigClass.installationOnly.duration})` : 'GHC 2,000 (2 Weeks)'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Deposit (Full Package):</span>
                    <span className="text-pink-300 font-semibold">
                      {loadingSettings ? 'Loading...' : settings?.wigClass.fullPackage.depositAmount ? `GHC ${settings.wigClass.fullPackage.depositAmount.toLocaleString()}` : 'GHC 800'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Deposit (Installation):</span>
                    <span className="text-pink-300 font-semibold">
                      {loadingSettings ? 'Loading...' : settings?.wigClass.installationOnly.depositAmount ? `GHC ${settings.wigClass.installationOnly.depositAmount.toLocaleString()}` : 'GHC 600'}
                    </span>
                  </div>
                </div>
                <button className="w-full mt-4 px-4 py-2 bg-pink-500/20 hover:bg-pink-500/30 text-pink-200 text-sm font-medium rounded-md transition-all duration-300 border border-pink-500/40">
                  View Curriculum →
                </button>
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* Braiding Class Curriculum */}
        {selectedClass === 'braiding' && !showForm && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            <button
              onClick={handleBackToClasses}
              className="flex items-center text-pink-300 hover:text-pink-200 transition-colors mb-6"
            >
              <ArrowLeft size={20} className="mr-2" />
              <span className="font-['Noto_Serif_Display']">Back to Classes</span>
            </button>

            <div className="text-center mb-10">
              <h2 className="font-['Noto_Serif_Display'] text-3xl sm:text-4xl font-bold mb-4 text-pink-300">
                ✨ BRAID LIKE A PRO
              </h2>
              <p className="text-gray-300 text-sm sm:text-base">
                The Ultimate Braiding Class
              </p>
            </div>

            {/* Curriculum Sections */}
            <div className="space-y-6">
              <motion.div
                className="bg-black/80 backdrop-blur-sm rounded-lg shadow-lg p-6 border border-pink-500/20"
                whileHover={{ boxShadow: "0 8px 20px rgba(0, 0, 0, 0.4)" }}
              >
                <h3 className="font-['Noto_Serif_Display'] font-bold text-xl uppercase mb-3 tracking-wider text-pink-300">
                  The Art of Braiding
                </h3>
                <div className="h-px bg-white/10 mb-4" />
                <ul className="space-y-2 text-sm text-gray-300 leading-relaxed">
                  <li>• Knotless Braids (all sizes – S, M, SM)</li>
                  <li>• Faux Locs, Soft Locs & Invisible Locs</li>
                  <li>• Butterfly Locs & Boho Locs & Boho Braids</li>
                  <li>• Customized Handmade Loc Extensions</li>
                  <li>• Island Twists, Marley Twists & Passion Twists</li>
                  <li>• Senegalese Twists & Spiral Braids</li>
                  <li>• Cornrows (Feed-in, Stitch, Straight-back, Tribal, Creative Patterns)</li>
                </ul>
              </motion.div>

              <motion.div
                className="bg-black/80 backdrop-blur-sm rounded-lg shadow-lg p-6 border border-pink-500/20"
                whileHover={{ boxShadow: "0 8px 20px rgba(0, 0, 0, 0.4)" }}
              >
                <h3 className="font-['Noto_Serif_Display'] font-bold text-xl uppercase mb-3 tracking-wider text-pink-300">
                  Practical Training
                </h3>
                <div className="h-px bg-white/10 mb-4" />
                <ul className="space-y-2 text-sm text-gray-300 leading-relaxed">
                  <li>• Perfect Parting & Sectioning Techniques</li>
                  <li>• Hair Parting Blueprints for Various Styles</li>
                  <li>• Portion Control of Extensions & Blending Techniques</li>
                  <li>• Feed-in Hair Extension Methods (theory + practical)</li>
                  <li>• Moulding & Prepping Natural/Perm Hair</li>
                  <li>• Finishing Techniques: Curling, Trimming, Sealing</li>
                </ul>
              </motion.div>

              <motion.div
                className="bg-black/80 backdrop-blur-sm rounded-lg shadow-lg p-6 border border-pink-500/20"
                whileHover={{ boxShadow: "0 8px 20px rgba(0, 0, 0, 0.4)" }}
              >
                <h3 className="font-['Noto_Serif_Display'] font-bold text-xl uppercase mb-3 tracking-wider text-pink-300">
                  Professional Growth for Braiders
                </h3>
                <div className="h-px bg-white/10 mb-4" />
                <ul className="space-y-2 text-sm text-gray-300 leading-relaxed">
                  <li>• Client Consultation & Braid Care</li>
                  <li>• Business Growth Strategies: Pricing, Client Retention & Branding</li>
                  <li>• Social Media Marketing & Content Creation</li>
                  <li>• Phone Photography & Videography</li>
                  <li>• Personal Branding & Online Presence</li>
                  <li>• Customer Service Excellence</li>
                  <li>• Introduction to Canva & CapCut (design, reels, content editing)</li>
                </ul>
              </motion.div>

              <motion.div
                className="bg-black/80 backdrop-blur-sm rounded-lg shadow-lg p-6 border border-pink-500/20"
                whileHover={{ boxShadow: "0 8px 20px rgba(0, 0, 0, 0.4)" }}
              >
                <h3 className="font-['Noto_Serif_Display'] font-bold text-xl uppercase mb-3 tracking-wider text-pink-300">
                  What's Included
                </h3>
                <div className="h-px bg-white/10 mb-4" />
                <ul className="space-y-2 text-sm text-gray-300 leading-relaxed">
                  <li>• The Hair Engineer Ultimate Braiding Manual</li>
                  <li>• Premium Training Kit (Comb, Crotchet Pin, Edges Brush, Crocodile Clip)</li>
                  <li>• Hands-On Physical Training (step-by-step)</li>
                  <li>• Advanced Parting Blueprints & Vendor Lists</li>
                  <li>• Certificate of Completion</li>
                  <li>• Daily Practice & Supervision</li>
                  <li>• Live Coaching, Feedback & Q&A</li>
                  <li>• Community Support & Networking (Student Group)</li>
                  <li>• Post-Class Mentorship & Follow-Up</li>
                  <li>• Lifetime Access to Updated Materials</li>
                </ul>
                <p className="text-xs text-gray-400 mt-4">
                  👉 Students must provide their own hair extensions for practice, mannequin head & stand.
                </p>
              </motion.div>
            </div>

            {/* Register Button */}
            <div className="text-center pt-6">
              <button
                onClick={handleShowForm}
                className="px-8 py-3 bg-pink-500 hover:bg-pink-600 text-white font-semibold rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl font-['Noto_Serif_Display']"
              >
                Register for Braiding Class
              </button>
            </div>
          </motion.div>
        )}

        {/* Wig Class Curriculum */}
        {selectedClass === 'wig' && !showForm && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            <button
              onClick={handleBackToClasses}
              className="flex items-center text-pink-300 hover:text-pink-200 transition-colors mb-6"
            >
              <ArrowLeft size={20} className="mr-2" />
              <span className="font-['Noto_Serif_Display']">Back to Classes</span>
            </button>

            <div className="text-center mb-10">
              <h2 className="font-['Noto_Serif_Display'] text-3xl sm:text-4xl font-bold mb-4 text-pink-300">
                ✨ INSTALL LIKE A PRO
              </h2>
              <p className="text-gray-300 text-sm sm:text-base">
                The Ultimate Wig Making & Installation Class
              </p>
            </div>

            {/* Curriculum Sections */}
            <div className="space-y-6">
              <motion.div
                className="bg-black/80 backdrop-blur-sm rounded-lg shadow-lg p-6 border border-pink-500/20"
                whileHover={{ boxShadow: "0 8px 20px rgba(0, 0, 0, 0.4)" }}
              >
                <h3 className="font-['Noto_Serif_Display'] font-bold text-xl uppercase mb-3 tracking-wider text-pink-300">
                  Wig Construction & Customization
                </h3>
                <div className="h-px bg-white/10 mb-4" />
                <ul className="space-y-2 text-sm text-gray-300 leading-relaxed">
                  <li>• Frontal and Closure Wig Making</li>
                  <li>• Cap Adjustments for Perfect Fit</li>
                  <li>• How to Bleach Lace Knots Correctly</li>
                  <li>• Lace Tinting & Color Matching</li>
                  <li>• Plucking for a Natural Hairline</li>
                </ul>
              </motion.div>

              <motion.div
                className="bg-black/80 backdrop-blur-sm rounded-lg shadow-lg p-6 border border-pink-500/20"
                whileHover={{ boxShadow: "0 8px 20px rgba(0, 0, 0, 0.4)" }}
              >
                <h3 className="font-['Noto_Serif_Display'] font-bold text-xl uppercase mb-3 tracking-wider text-pink-300">
                  Installation Techniques
                </h3>
                <div className="h-px bg-white/10 mb-4" />
                <ul className="space-y-2 text-sm text-gray-300 leading-relaxed">
                  <li>• The Bald Cap Method (Step-by-Step)</li>
                  <li>• Proper Lace Application for a Perfect Melt</li>
                  <li>• Seamless Melting Techniques</li>
                  <li>• How to Lay Frontals & Closures Flawlessly</li>
                  <li>• Securing Wigs for Longevity</li>
                </ul>
              </motion.div>

              <motion.div
                className="bg-black/80 backdrop-blur-sm rounded-lg shadow-lg p-6 border border-pink-500/20"
                whileHover={{ boxShadow: "0 8px 20px rgba(0, 0, 0, 0.4)" }}
              >
                <h3 className="font-['Noto_Serif_Display'] font-bold text-xl uppercase mb-3 tracking-wider text-pink-300">
                  Styling Mastery
                </h3>
                <div className="h-px bg-white/10 mb-4" />
                <ul className="space-y-2 text-sm text-gray-300 leading-relaxed">
                  <li>• Heat Styling: Straightening, Curling, Crimping, Wand Curls, and Bob Cuts</li>
                  <li>• Sleek Down & Flat Install Techniques</li>
                  <li>• Baby Hair & Edge Styling</li>
                  <li>• Finishing Touches for Professional Results</li>
                </ul>
              </motion.div>

              <motion.div
                className="bg-black/80 backdrop-blur-sm rounded-lg shadow-lg p-6 border border-pink-500/20"
                whileHover={{ boxShadow: "0 8px 20px rgba(0, 0, 0, 0.4)" }}
              >
                <h3 className="font-['Noto_Serif_Display'] font-bold text-xl uppercase mb-3 tracking-wider text-pink-300">
                  Wig Care & Maintenance
                </h3>
                <div className="h-px bg-white/10 mb-4" />
                <ul className="space-y-2 text-sm text-gray-300 leading-relaxed">
                  <li>• Wig Revamping (Deep Wash, Protein Treatment, Restyling)</li>
                  <li>• Product Knowledge & Maintenance Best Practices</li>
                  <li>• Proper Storage and Handling for Client Retention</li>
                </ul>
              </motion.div>

              <motion.div
                className="bg-black/80 backdrop-blur-sm rounded-lg shadow-lg p-6 border border-pink-500/20"
                whileHover={{ boxShadow: "0 8px 20px rgba(0, 0, 0, 0.4)" }}
              >
                <h3 className="font-['Noto_Serif_Display'] font-bold text-xl uppercase mb-3 tracking-wider text-pink-300">
                  21st-Century Hairstylist Skills
                </h3>
                <div className="h-px bg-white/10 mb-4" />
                <ul className="space-y-2 text-sm text-gray-300 leading-relaxed">
                  <li>• Business Growth for Hairstylists: Pricing, Branding & Client Retention</li>
                  <li>• Content Creation & Marketing (Reels, Tutorials, Flyers)</li>
                  <li>• Photography & Videography with Your Phone</li>
                  <li>• Social Media Strategy & Personal Branding</li>
                  <li>• Customer Experience & Professional Conduct</li>
                </ul>
              </motion.div>

              <motion.div
                className="bg-black/80 backdrop-blur-sm rounded-lg shadow-lg p-6 border border-pink-500/20"
                whileHover={{ boxShadow: "0 8px 20px rgba(0, 0, 0, 0.4)" }}
              >
                <h3 className="font-['Noto_Serif_Display'] font-bold text-xl uppercase mb-3 tracking-wider text-pink-300">
                  What's Included
                </h3>
                <div className="h-px bg-white/10 mb-4" />
                <ul className="space-y-2 text-sm text-gray-300 leading-relaxed">
                  <li>• Hands-On Physical Training (step-by-step guidance)</li>
                  <li>• Live Demonstrations + Practical Supervision</li>
                  <li>• Certificate of Completion</li>
                  <li>• Post-Class Mentorship & Follow-Up</li>
                  <li>• Lifetime Access to Updated Materials</li>
                </ul>
              </motion.div>

              <motion.div
                className="bg-black/80 backdrop-blur-sm rounded-lg shadow-lg p-6 border border-pink-500/20"
                whileHover={{ boxShadow: "0 8px 20px rgba(0, 0, 0, 0.4)" }}
              >
                <h3 className="font-['Noto_Serif_Display'] font-bold text-xl uppercase mb-3 tracking-wider text-pink-300">
                  Investment
                </h3>
                <div className="h-px bg-white/10 mb-4" />
                <div className="space-y-4 text-sm text-gray-300">
                  <div>
                    <p className="text-pink-300 font-semibold mb-1">FULL PACKAGE: Wig Making & Installation Class</p>
                    <p className="text-2xl font-bold text-pink-300 mb-1">GHC 2,500</p>
                    <p className="text-xs text-gray-400">(Includes wig construction, installation & styling)</p>
                    <p className="text-xs text-gray-400">📆 Duration: 3 Weeks</p>
                  </div>
                  <div className="h-px bg-white/10" />
                  <div>
                    <p className="text-pink-300 font-semibold mb-1">INSTALLATION & STYLING ONLY</p>
                    <p className="text-2xl font-bold text-pink-300 mb-1">GHC 2,000</p>
                    <p className="text-xs text-gray-400">(Includes installation, styling & finishing techniques)</p>
                    <p className="text-xs text-gray-400">📆 Duration: 2 Weeks</p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Register Button */}
            <div className="text-center pt-6">
              <button
                onClick={handleShowForm}
                className="px-8 py-3 bg-pink-500 hover:bg-pink-600 text-white font-semibold rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl font-['Noto_Serif_Display']"
              >
                Register for Wig Class
              </button>
            </div>
          </motion.div>
        )}

        {/* Registration Form */}
        {showForm && selectedClass && (
          <motion.div
            id="registration-form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            <button
              onClick={() => setShowForm(false)}
              className="flex items-center text-pink-300 hover:text-pink-200 transition-colors mb-6"
            >
              <ArrowLeft size={20} className="mr-2" />
              <span className="font-['Noto_Serif_Display']">Back to Curriculum</span>
            </button>

            <div className="text-center mb-8">
              <h2 className="font-['Noto_Serif_Display'] text-3xl sm:text-4xl font-bold mb-4 text-pink-300">
                Register Now
              </h2>
              <p className="text-gray-300 text-sm sm:text-base">
                Complete the form below to secure your spot
              </p>
            </div>

            <AcademyClassForm onSuccess={() => {
              // Don't immediately close - let the success modal show first
              // The modal will handle the closing
            }} />
          </motion.div>
        )}
      </div>

      {/* Footer */}
      <footer className="w-full bg-neutral-900 mt-20 pt-12 pb-6 border-t border-gray-800">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-gray-400 text-sm mb-2 font-['Noto_Serif_Display']">
            © 2025 The Hair Engineer Academy. All Rights Reserved.
          </p>
          <p className="text-gray-500 text-xs">
            ✅ Limited Seats Available
          </p>
        </div>
      </footer>
    </div>
  );
}