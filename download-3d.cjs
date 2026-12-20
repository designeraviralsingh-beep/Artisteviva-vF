const fs = require('fs');
const https = require('https');

const screens = [
  { name: 'home-3d.html', url: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJxEgxzdGl0Y2hfZmlsZXMaYQosc3RpdGNoX2h0bWxfMDAwNjVjMTI2NzVjMDg1YzAyMDc5MTYxZjEzYjJkZjcSCxIHEKGxtf2CBRgBkgEjCgpwcm9qZWN0X2lkEhVCEzMzOTU0MzE2ODg1MzgxMjY1MTM&filename=&opi=89354086' },
  { name: 'gallery-3d.html', url: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJxEgxzdGl0Y2hfZmlsZXMaYQosc3RpdGNoX2h0bWxfMDAwNjVjMTI2NGI5N2FkMDAyMmQ2YmU4MzcyZmUxZDkSCxIHEKGxtf2CBRgBkgEjCgpwcm9qZWN0X2lkEhVCEzMzOTU0MzE2ODg1MzgxMjY1MTM&filename=&opi=89354086' },
  { name: 'commissions-3d.html', url: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJxEgxzdGl0Y2hfZmlsZXMaYQosc3RpdGNoX2h0bWxfMDAwNjVjMTI2NDZiNTY0NDA3Nzk5ZGRmMTEyOTI3ZTMSCxIHEKGxtf2CBRgBkgEjCgpwcm9qZWN0X2lkEhVCEzMzOTU0MzE2ODg1MzgxMjY1MTM&filename=&opi=89354086' }
];

screens.forEach(screen => {
  https.get(screen.url, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      fs.writeFileSync(screen.name, data);
      console.log(`Downloaded ${screen.name}`);
    });
  }).on('error', err => {
    console.error(`Error downloading ${screen.name}: ${err.message}`);
  });
});
