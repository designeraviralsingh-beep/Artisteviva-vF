const fs = require('fs');

const screens = [
  { name: 'home-3d.html', url: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJxEgxzdGl0Y2hfZmlsZXMaYQosc3RpdGNoX2h0bWxfMDAwNjVjMTI2NzVjMDg1YzAyMDc5MTYxZjEzYjJkZjcSCxIHEKGxtf2CBRgBkgEjCgpwcm9qZWN0X2lkEhVCEzMzOTU0MzE2ODg1MzgxMjY1MTM&filename=&opi=89354086' },
  { name: 'gallery-3d.html', url: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJxEgxzdGl0Y2hfZmlsZXMaYQosc3RpdGNoX2h0bWxfMDAwNjVjMTI2NGI5N2FkMDAyMmQ2YmU4MzcyZmUxZDkSCxIHEKGxtf2CBRgBkgEjCgpwcm9qZWN0X2lkEhVCEzMzOTU0MzE2ODg1MzgxMjY1MTM&filename=&opi=89354086' },
  { name: 'commissions-3d.html', url: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJxEgxzdGl0Y2hfZmlsZXMaYQosc3RpdGNoX2h0bWxfMDAwNjVjMTI2NDZiNTY0NDA3Nzk5ZGRmMTEyOTI3ZTMSCxIHEKGxtf2CBRgBkgEjCgpwcm9qZWN0X2lkEhVCEzMzOTU0MzE2ODg1MzgxMjY1MTM&filename=&opi=89354086' }
];

async function downloadScreens() {
  for (const screen of screens) {
    try {
      console.log(`Downloading ${screen.name}...`);
      const response = await fetch(screen.url);
      if (!response.ok) throw new Error(`Unexpected response ${response.statusText}`);
      const html = await response.text();
      fs.writeFileSync(screen.name, html);
      console.log(`Saved ${screen.name} (${html.length} bytes)`);
    } catch (err) {
      console.error(`Error downloading ${screen.name}:`, err);
    }
  }
}

downloadScreens();
