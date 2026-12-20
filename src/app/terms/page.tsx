import React from 'react';

export const metadata = {
  title: 'Terms of Service | Artiste Viva',
  description: 'Terms and conditions for using our services.',
};

export default function TermsOfServicePage() {
  return (
    <div className="bg-[#FAF8F5] bg-paper-ruled min-h-screen text-[#171717] pb-24 pt-32 px-4 sm:px-6 lg:px-8 text-left">
      <div className="max-w-4xl mx-auto space-y-8 relative">
        <div className="border-b border-[#E8E1D4] pb-6">
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="tag-mustard">LEGAL ARCHIVE</span>
            <span className="tag-sky">USER AGREEMENT</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#171717] uppercase tracking-tight">Terms of Service</h1>
          <p className="text-xs sm:text-sm text-[#6F6A60] mt-1 font-mono">Last Updated: September 22, 2026</p>
        </div>
        
        <div className="relative">
          <div className="washi-tape-strip -top-3 left-10 rotate-[1deg] z-20"></div>
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 sm:p-10 rounded-xl shadow-md space-y-6 text-sm text-[#6F6A60] leading-relaxed font-sans">
            <div>
              <h2 className="font-serif text-lg text-[#171717] mb-2 font-medium">1. Agreement to Terms</h2>
              <p>
                By accessing or using the Artiste Viva platform, you agree to be bound by these Terms of Service. 
                If you disagree with any part of the terms, then you may not access the service.
              </p>
            </div>

            <div className="pt-4 border-t border-[#E8E1D4]">
              <h2 className="font-serif text-lg text-[#171717] mb-2 font-medium">2. Art Commissions</h2>
              <p>
                When commissioning an artwork through our platform, you agree to provide accurate reference materials 
                and clear instructions to the artist. The artist retains copyright of the final piece unless exclusively 
                transferred in writing. A non-refundable deposit is required to commence work.
              </p>
            </div>

            <div className="pt-4 border-t border-[#E8E1D4]">
              <h2 className="font-serif text-lg text-[#171717] mb-2 font-medium">3. Shipping and Returns</h2>
              <p>
                Physical artworks are shipped with premium white-glove service. Due to the bespoke nature of custom 
                commissions, returns are only accepted in the case of damage during transit. Please inspect all artworks 
                immediately upon receipt.
              </p>
            </div>

            <div className="pt-4 border-t border-[#E8E1D4]">
              <h2 className="font-serif text-lg text-[#171717] mb-2 font-medium">4. Intellectual Property</h2>
              <p>
                The Artiste Viva service and its original content, features, and functionality are and will remain 
                the exclusive property of Artiste Viva and its licensors.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
