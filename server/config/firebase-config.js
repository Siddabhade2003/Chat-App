import { readFile } from "fs/promises";
import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

async function loadServiceAccount() {
  const jsonStr = await readFile(new URL("./serviceAccountKey.json", import.meta.url), "utf-8");
  return JSON.parse(jsonStr);
}

async function initFirebase() {
  const serviceAccountKey = await loadServiceAccount();

  const app = initializeApp({
    credential: cert(serviceAccountKey),
  });

  return getAuth(app);
}

const auth = await initFirebase();

export default auth;
