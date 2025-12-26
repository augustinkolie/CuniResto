// utils/firebase.js

// 1. Importer les fonctions nécessaires
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth"; // Importe le module d'authentification

// 2. Votre configuration Firebase (vos clés sont sécurisées, ce sont des clés publiques)
const firebaseConfig = {
  apiKey: "AIzaSyB42LUDSYkCCXWbuBKW1lluIBvINzXCCSDM",
  authDomain: "cuni-auth.firebaseapp.com",
  projectId: "cuni-auth",
  storageBucket: "cuni-auth.firebaseapp.com",
  messagingSenderId: "4317183538",
  appId: "1:4317183538:web:3ecac2a9815a11332ec62b",
  // measurementId: "G-MN0DDDETY7" // Désactivé
};

// 3. Initialiser Firebase
const app = initializeApp(firebaseConfig);

// 4. Initialiser et exporter les services dont vous aurez besoin
export const auth = getAuth(app); // Nous aurons besoin de ce module pour l'authentification

// Si vous aviez d'autres services, vous les exporteriez ici :
// export const db = getFirestore(app);