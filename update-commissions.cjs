const fs = require('fs');

const file = 'src/app/commissions/page.tsx';
let content = fs.readFileSync(file, 'utf-8');

// Add imports and state
content = `"use client";\nimport { useState } from 'react';\n` + content;
content = content.replace(
    'export default function CommissionsHub() {',
    'export default function CommissionsHub() {\n  const [currentStep, setCurrentStep] = useState(1);\n  const [budget, setBudget] = useState(12000);\n'
);

// Update nav buttons
for (let i = 1; i <= 5; i++) {
    const defaultActive = i === 1;
    const oldClass = defaultActive 
        ? 'step-nav-btn flex items-center gap-space-sm text-left p-space-sm rounded-lg transition-all bg-primary text-on-primary'
        : 'step-nav-btn flex items-center gap-space-sm text-left p-space-sm rounded-lg transition-all text-on-surface-variant hover:text-on-surface';
    
    // Some regex to find the button tag and replace its class and add onClick
    const btnRegex = new RegExp(`<button className="${oldClass}" id="nav-step-${i}" >`);
    content = content.replace(btnRegex, `<button onClick={() => setCurrentStep(${i})} className={\`step-nav-btn flex items-center gap-space-sm text-left p-space-sm rounded-lg transition-all \${currentStep === ${i} ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'}\`} id="nav-step-${i}">`);
}

// Update step content visibility
for (let i = 1; i <= 5; i++) {
    const hiddenStr = i === 1 ? '' : 'hidden ';
    const oldClass = `step-content ${hiddenStr}flex flex-col gap-space-lg`;
    const newClass = `\`step-content flex flex-col gap-space-lg \${currentStep === ${i} ? '' : 'hidden'}\``;
    
    const contentRegex = new RegExp(`<div className="${oldClass}" id="step-content-${i}">`);
    content = content.replace(contentRegex, `<div className={${newClass}} id="step-content-${i}">`);
}

// Update "Continue" buttons
// Find all button containing "Continue" inside
content = content.replace(
    /<button className="bg-primary text-on-primary px-space-lg py-space-sm rounded-lg font-label-md hover:bg-primary-container transition-all flex items-center gap-space-xs" >(\s*Continue .*?)<\/button>/g,
    '<button onClick={() => setCurrentStep(prev => Math.min(5, prev + 1))} className="bg-primary text-on-primary px-space-lg py-space-sm rounded-lg font-label-md hover:bg-primary-container transition-all flex items-center gap-space-xs">$1</button>'
);

// Update "Back" buttons
content = content.replace(
    /<button className="bg-surface-container-low text-on-surface px-space-lg py-space-sm rounded-lg font-label-md hover:bg-surface-bright transition-all" >Back<\/button>/g,
    '<button onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))} className="bg-surface-container-low text-on-surface px-space-lg py-space-sm rounded-lg font-label-md hover:bg-surface-bright transition-all">Back</button>'
);

// Specifically handle step 3 to 4 "Generate Artist Matches"
content = content.replace(
    /<button className="bg-primary text-on-primary px-space-lg py-space-sm rounded-lg font-label-md hover:bg-primary-container transition-all flex items-center gap-space-xs" >(\s*Generate Artist Matches .*?)<\/button>/g,
    '<button onClick={() => setCurrentStep(4)} className="bg-primary text-on-primary px-space-lg py-space-sm rounded-lg font-label-md hover:bg-primary-container transition-all flex items-center gap-space-xs">$1</button>'
);

// Specifically handle step 4 "Approve Quote & Commission"
content = content.replace(
    /<button className="bg-primary text-on-primary px-space-md py-space-sm rounded-lg font-label-md hover:bg-primary-container transition-all shrink-0" >Approve Quote &amp; Commission<\/button>/g,
    '<button onClick={() => setCurrentStep(5)} className="bg-primary text-on-primary px-space-md py-space-sm rounded-lg font-label-md hover:bg-primary-container transition-all shrink-0">Approve Quote &amp; Commission</button>'
);
content = content.replace(
    /<button className="bg-surface-container-high text-on-surface px-space-md py-space-sm rounded-lg font-label-md hover:bg-surface-bright transition-all shrink-0" >Approve Quote &amp; Commission<\/button>/g,
    '<button onClick={() => setCurrentStep(5)} className="bg-surface-container-high text-on-surface px-space-md py-space-sm rounded-lg font-label-md hover:bg-surface-bright transition-all shrink-0">Approve Quote &amp; Commission</button>'
);

// Specifically handle "Skip to Active Progress Tracker"
content = content.replace(
    /<button className="text-on-surface-variant hover:text-on-surface font-label-md transition-all" >Skip to Active Progress Tracker →<\/button>/g,
    '<button onClick={() => setCurrentStep(5)} className="text-on-surface-variant hover:text-on-surface font-label-md transition-all">Skip to Active Progress Tracker →</button>'
);

// Budget Slider
content = content.replace(
    /<span className="font-label-md text-primary" id="budget-val">\$12,000 USD<\/span>/g,
    '<span className="font-label-md text-primary" id="budget-val">${budget.toLocaleString()} USD</span>'
);
content = content.replace(
    /<input className="w-full accent-primary bg-surface-container-low cursor-pointer" max="50000" min="3000"  step="1000" type="range" value="12000"\/>/g,
    '<input className="w-full accent-primary bg-surface-container-low cursor-pointer" max="50000" min="3000" step="1000" type="range" value={budget} onChange={(e) => setBudget(parseInt(e.target.value))}/>'
);

fs.writeFileSync(file, content);
