import React, { useState } from "react";
import { FaQuestionCircle, FaEnvelope, FaBook, FaLifeRing, FaChevronDown, FaChevronUp } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import SupportModal from "./SupportModal";

const Help = () => {
  const [activeIndex, setActiveIndex] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  const faqs = [
    {
      question: "How do I create a post?",
      answer: "To create a post, click on the 'Create' button in the sidebar. You can choose to post normally or use the 'Anonymous' toggle to hide your identity."
    },
    {
      question: "How can I report lost items?",
      answer: "Navigate to the 'Lost & Found' section from the sidebar and use the 'Report Item' form."
    },
    {
      question: "How do I update my profile?",
      answer: "Go to your profile page and click the 'Edit Profile' button to change your avatar, bio, or name."
    },
    {
      question: "Is my data secure?",
      answer: "Yes, we prioritize your privacy. Even anonymous posts are moderated to ensure community safety."
    }
  ];

  const toggleAccordion = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-10 pb-24 bg-transparent min-h-screen">
      
      {/* --- HEADER --- */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20 mb-4">
          <FaLifeRing className="text-4xl text-blue-500 animate-spin-slow" />
        </div>
        <h1 className="text-4xl font-black text-white tracking-tighter uppercase">
          Help <span className="text-blue-500">Center</span>
        </h1>
        <p className="text-slate-400 font-medium max-w-md mx-auto">
          Find answers to common questions or establish a secure uplink with support.
        </p>
      </div>

      {/* --- TOP CARDS (NAVIGATION) --- */}
      <div className="grid md:grid-cols-3 gap-6">
        {[
          { 
            title: "Documentation", 
            icon: <FaBook />, 
            color: "text-green-500", 
            desc: "Learn how to use all features.", 
            action: () => navigate('/docs'), 
            label: "Read Docs" 
          },
          { 
            title: "FAQs", 
            icon: <FaQuestionCircle />, 
            color: "text-purple-500", 
            desc: "Quick answers to common issues.", 
            action: () => document.getElementById('faq-section').scrollIntoView({ behavior: 'smooth' }), 
            label: "View FAQs" 
          },
          { 
            title: "Support", 
            icon: <FaEnvelope />, 
            color: "text-red-500", 
            desc: "Direct communication with team.", 
            action: () => setIsModalOpen(true), 
            label: "Send Message" 
          }
        ].map((card, i) => (
          <div key={i} className="bg-[#1e293b]/50 backdrop-blur-md p-8 rounded-[2rem] border border-slate-800 hover:border-blue-500/40 transition-all group">
            <div className={`text-4xl ${card.color} mb-4 group-hover:scale-110 transition-transform`}>
              {card.icon}
            </div>
            <h3 className="text-xl font-bold text-white mb-2">{card.title}</h3>
            <p className="text-sm text-slate-400 mb-6">{card.desc}</p>
            <button 
              onClick={card.action} 
              className="w-full py-3 bg-slate-800 hover:bg-blue-600 text-white rounded-xl font-bold text-sm transition-colors border border-slate-700"
            >
              {card.label}
            </button>
          </div>
        ))}
      </div>

      {/* --- FAQ SECTION --- */}
      <section id="faq-section" className="bg-[#1e293b]/30 rounded-[2.5rem] border border-slate-800 overflow-hidden">
        <div className="bg-[#1e293b]/80 p-6 border-b border-slate-800">
          <h2 className="text-xl font-black text-white uppercase tracking-widest">Frequently Asked Questions</h2>
        </div>
        <div className="p-8 space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="bg-black/20 rounded-2xl border border-slate-800/50 overflow-hidden">
              <button
                className="w-full text-left p-5 flex justify-between items-center group transition-colors"
                onClick={() => toggleAccordion(index)}
              >
                <span className={`font-bold transition-colors ${activeIndex === index ? 'text-blue-400' : 'text-slate-300 group-hover:text-white'}`}>
                  {faq.question}
                </span>
                <span className="text-slate-500">
                  {activeIndex === index ? <FaChevronUp /> : <FaChevronDown />}
                </span>
              </button>
              {activeIndex === index && (
                <div className="px-5 pb-5 animate-in slide-in-from-top-2 duration-300">
                  <p className="text-slate-400 leading-relaxed font-medium border-t border-slate-800 pt-4">
                    {faq.answer}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* --- BOTTOM CTA --- */}
      <section className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-blue-800 rounded-[2.5rem] p-10 text-center shadow-2xl shadow-blue-500/20">
        <div className="relative z-10">
          <h2 className="text-2xl font-black text-white uppercase">Still have questions?</h2>
          <p className="text-blue-100 mt-2 font-medium">Our support team is standing by to resolve system anomalies.</p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="mt-6 bg-white text-blue-600 px-8 py-3 rounded-xl font-black uppercase text-sm hover:bg-blue-50 transition-all shadow-xl active:scale-95"
          >
            Establish Uplink
          </button>
        </div>
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
      </section>

      <SupportModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
};

export default Help;