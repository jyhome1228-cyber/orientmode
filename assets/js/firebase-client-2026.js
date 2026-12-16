import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { getFunctions } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-functions.js";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app-check.js";
import { firebaseConfig, appCheckSiteKey } from "./firebase-config-2026.js?v=20261216-connect2";
export const configured = ["apiKey", "authDomain", "projectId", "appId"].every(k => typeof firebaseConfig[k] === "string" && firebaseConfig[k].trim().length > 4);
export const publicSubmissionReady = configured && Boolean(appCheckSiteKey.trim());
export const app = configured ? (getApps()[0] || initializeApp(firebaseConfig)) : null;
if (publicSubmissionReady) {
  initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(appCheckSiteKey),
    isTokenAutoRefreshEnabled: true
  });
}
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
export const functions = app ? getFunctions(app, "asia-northeast3") : null;
