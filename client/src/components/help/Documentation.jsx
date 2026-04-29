import React from "react";
import { FaTerminal, FaSearchLocation, FaUserShield, FaSatelliteDish, FaChevronRight } from "react-icons/fa";

const Documentation = () => {
  const protocols = [
    {
      title: "Node Initialization",
      icon: <FaTerminal className="text-blue-500" />,
      content: "Welcome to Socially. Your student profile is your unique identity node. Ensure your credentials are verified to access encrypted campus channels.",
      tips: ["Complete your bio", "Sync student email", "Set profile avatar"]
    },
    {
      title: "Lost & Found Protocol",
      icon: <FaSearchLocation className="text-green-500" />,
      content: "If you lose or find an item, use the 'Create' module. High-resolution imagery and precise location data are required for rapid recovery.",
      tips: ["Upload clear photos", "Tag precise locations", "Mark as 'Recovered' when found"]
    },
    {
      title: "Anonymity & Privacy",
      icon: <FaUserShield className="text-purple-500" />,
      content: "You can toggle 'Anonymous Mode' for sensitive posts. While your identity is hidden from the public feed, administrators monitor for protocol violations to maintain safety.",
      tips: ["Use toggle in Create modal", "Respect peer privacy", "Reports are confidential"]
    },
    {
      title: "Support Signal Uplinks",
      icon: <FaSatelliteDish className="text-red-500" />,
      content: "Encountering a system anomaly or security breach? Establish a support uplink via the Help Center. Administrators monitor all signals in real-time.",
      tips: ["Be specific in subject", "Provide error details", "Wait for response ping"]
    }
  ];

  return (
    <div className="min-h-screen bg-[#0f172a] p-4 md:p-10 pb-24">
      <div className="max-w-4xl mx-auto">
        {/* --- HEADER --- */}
        <div className="flex flex-col mb-12 space-y-2">
          <div className="flex items-center gap-3 text-blue-500 font-mono text-xs tracking-[0.3em] uppercase">
            <span className="h-[1px] w-8 bg-blue-500/50"></span>
            Reference Manual v1.0.4
          </div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tighter">
            Student <span className="text-blue-500">Protocols</span>
          </h1>
          <p className="text-slate-400 font-medium max-w-xl">
            Guidelines for maintaining system integrity and navigating the Socially infrastructure.
          </p>
        </div>

        {/* --- PROTOCOL CARDS --- */}
        <div className="space-y-6">
          {protocols.map((protocol, index) => (
            <div 
              key={index} 
              className="group bg-[#1e293b]/30 backdrop-blur-sm border border-slate-800 p-8 rounded-[2rem] hover:bg-[#1e293b]/50 hover:border-blue-500/30 transition-all duration-300"
            >
              <div className="flex flex-col md:flex-row md:items-start gap-6">
                <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 text-3xl group-hover:scale-110 transition-transform duration-500">
                  {protocol.icon}
                </div>
                
                <div className="flex-1 space-y-4">
                  <h2 className="text-xl font-black text-white uppercase tracking-wide group-hover:text-blue-400 transition-colors">
                    {protocol.title}
                  </h2>
                  <p className="text-slate-400 leading-relaxed font-medium">
                    {protocol.content}
                  </p>
                  
                  {/* Action Tips */}
                  <div className="flex flex-wrap gap-2 pt-2">
                    {protocol.tips.map((tip, tIdx) => (
                      <span key={tIdx} className="flex items-center gap-2 px-3 py-1 bg-black/30 border border-slate-800 rounded-full text-[10px] font-bold text-slate-500 uppercase">
                        <FaChevronRight className="text-blue-500 text-[8px]" />
                        {tip}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* --- FOOTER --- */}
        <div className="mt-12 p-6 bg-blue-500/5 border border-blue-500/20 rounded-2xl text-center">
          <p className="text-xs text-blue-500/60 font-mono uppercase tracking-widest leading-loose">
            End of documentation // All data is subject to campus security act // Socially v2026.04
          </p>
        </div>
      </div>
    </div>
  );
};

export default Documentation;