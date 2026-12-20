const fs = require('fs');

const files = [
    'src/app/page.tsx',
    'src/app/gallery-shop/page.tsx',
    'src/app/artists/[id]/page.tsx',
    'src/app/commissions/page.tsx',
    'src/app/artists/page.tsx'
];

for (const file of files) {
    if (fs.existsSync(file)) {
        let content = fs.readFileSync(file, 'utf-8');
        
        // Fix onClick
        content = content.replace(/onclick=/g, 'onClick=');
        
        // Fix onInput
        content = content.replace(/oninput=/g, 'onInput=');
        
        // Fix string booleans: checked="checked" or checked="true" -> defaultChecked={true}
        content = content.replace(/checked="[^"]*"/g, 'defaultChecked={true}');
        content = content.replace(/disabled="[^"]*"/g, 'disabled={true}');
        
        // Fix numbers like tabindex="0"
        content = content.replace(/tabindex="([^"]+)"/g, (match, p1) => `tabIndex={${p1}}`);

        // Fix other common ones
        content = content.replace(/autocomplete="([^"]+)"/g, 'autoComplete="$1"');
        content = content.replace(/autofocus/g, 'autoFocus');
        content = content.replace(/maxlength="([^"]+)"/g, (match, p1) => `maxLength={${p1}}`);
        content = content.replace(/minlength="([^"]+)"/g, (match, p1) => `minLength={${p1}}`);
        content = content.replace(/stroke-width="([^"]+)"/g, 'strokeWidth="$1"');

        // specifically for gallery shop error: Type 'string' is not assignable to type 'boolean'.
        // likely something like required="required" or readOnly="readonly"
        content = content.replace(/required="[^"]*"/g, 'required={true}');
        content = content.replace(/readonly="[^"]*"/g, 'readOnly={true}');
        
        // And for contenteditable="true" -> contentEditable={true}
        content = content.replace(/contenteditable="([^"]+)"/g, (match, p1) => `contentEditable={${p1 === 'true'}}`);

        fs.writeFileSync(file, content);
    }
}
