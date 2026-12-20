import React from 'react';

export const metadata = {
  title: 'Privacy Policy | Artiste Viva',
  description: 'Our commitment to protecting your privacy.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-[#FAF8F5] bg-paper-ruled min-h-screen text-[#171717] pb-24 pt-32 px-4 sm:px-6 lg:px-8 text-left">
      <div className="max-w-4xl mx-auto space-y-8 relative">
        <div className="border-b border-[#E8E1D4] pb-6">
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="tag-mustard">LEGAL ARCHIVE</span>
            <span className="tag-lavender">DATA PROTECTION</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#171717] uppercase tracking-tight">Privacy Policy</h1>
          <p className="text-xs sm:text-sm text-[#6F6A60] mt-1 font-mono">Last Updated: September 22, 2026</p>
        </div>
        
        <div className="relative">
          <div className="washi-tape-strip -top-3 left-10 rotate-[-1deg] z-20"></div>
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 sm:p-10 rounded-xl shadow-md space-y-6 text-sm text-[#6F6A60] leading-relaxed font-sans">
            <div>
              <h2 className="font-serif text-lg text-[#171717] mb-2 font-medium">1. Introduction</h2>
              <p>
                At Artiste Viva, we respect your privacy and are committed to protecting your personal data. 
                This privacy policy will inform you about how we look after your personal data when you visit our 
                website (regardless of where you visit it from) and tell you about your privacy rights and how the law protects you.
              </p>
            </div>

            <div className="pt-4 border-t border-[#E8E1D4]">
              <h2 className="font-serif text-lg text-[#171717] mb-2 font-medium">2. The Data We Collect About You</h2>
              <p>
                Personal data, or personal information, means any information about an individual from which that person can be identified. 
                We may collect, use, store and transfer different kinds of personal data about you, including Identity Data, Contact Data, and Financial Data when you commission artworks.
              </p>
            </div>

            <div className="pt-4 border-t border-[#E8E1D4]">
              <h2 className="font-serif text-lg text-[#171717] mb-2 font-medium">3. How We Use Your Data</h2>
              <p>
                We will only use your personal data when the law allows us to. Most commonly, we will use your personal data in the following circumstances:
              </p>
              <ul className="list-disc pl-5 mt-2 space-y-1.5 font-sans">
                <li>Where we need to perform the contract we are about to enter into or have entered into with you (e.g. processing a commission).</li>
                <li>Where it is necessary for our legitimate interests (or those of a third party) and your interests and fundamental rights do not override those interests.</li>
                <li>Where we need to comply with a legal obligation.</li>
              </ul>
            </div>

            <div className="pt-4 border-t border-[#E8E1D4]">
              <h2 className="font-serif text-lg text-[#171717] mb-2 font-medium">4. Data Security</h2>
              <p>
                We have put in place appropriate security measures to prevent your personal data from being accidentally lost, used or accessed in an unauthorised way, altered or disclosed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
