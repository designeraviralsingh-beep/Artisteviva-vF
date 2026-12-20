const fs = require('fs');

let c = fs.readFileSync('src/app/commissions/page.tsx', 'utf8');

if (!c.includes('useState')) {
  c = c.replace(/import React/, 'import React, { useState }');
}

if (!c.includes('const [currentStep')) {
  c = c.replace(/export default function CommissionsHubPage\(\) \{/, 'export default function CommissionsHubPage() {\n  const [currentStep, setCurrentStep] = useState(1);\n');
}

// Update Navigation Buttons
for (let i = 1; i <= 5; i++) {
  // Replace the button classes and onclick
  const regex = new RegExp('<button className="step-nav-btn [^"]+" id="nav-step-' + i + '" onClick="switchStep\\(' + i + '\\)">', 'g');
  
  c = c.replace(regex, `<button className={\`step-nav-btn flex items-center gap-space-sm text-left p-space-sm rounded-lg transition-all \${currentStep === ${i} ? "bg-primary text-on-primary" : "text-on-surface-variant hover:text-on-surface"}\`} onClick={() => setCurrentStep(${i})}>`);
}

// Update Step Content Containers
for (let i = 1; i <= 5; i++) {
  const regex = new RegExp('<div className="step-content (?:hidden )?flex flex-col gap-space-lg" id="step-content-' + i + '">', 'g');
  c = c.replace(regex, `<div className={\`step-content flex-col gap-space-lg \${currentStep === ${i} ? "flex" : "hidden"}\`} id="step-content-${i}">`);
}

// Update other switchStep buttons
c = c.replace(/onClick="switchStep\((\d+)\)"/g, 'onClick={() => setCurrentStep(Number($1))}');

// Clean up invalid onclicks to prevent React errors, replacing them with dummy functions for now
c = c.replace(/onClick="selectCard\(this, '[^']+'\)"/g, 'onClick={(e) => { document.querySelectorAll(".commission-card").forEach(el => el.classList.remove("border-primary")); e.currentTarget.classList.add("border-primary"); e.currentTarget.classList.remove("border-transparent"); }}');
c = c.replace(/onClick="selectChip\(this, '[^']+'\)"/g, 'onClick={(e) => { document.querySelectorAll(".size-chip").forEach(el => el.classList.remove("border-primary")); e.currentTarget.classList.add("border-primary"); e.currentTarget.classList.remove("border-outline-variant"); }}');
c = c.replace(/onClick="approveQuote\(this\)"/g, 'onClick={() => setCurrentStep(5)}');
c = c.replace(/onClick="alert\([^)]+\)"/g, 'onClick={() => alert("Message sent to artist concierge.")}');

fs.writeFileSync('src/app/commissions/page.tsx', c);
