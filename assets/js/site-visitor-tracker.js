/* Optional Firebase visitor tracker loaded across public pages.
   Actual counting starts only after Firebase config, App Check and functions deploy. */
const script=document.createElement("script");
script.type="module";
script.src=new URL("./firebase-visitor-2026.js?v=20261216-f1",document.currentScript.src).href;
document.head.appendChild(script);
