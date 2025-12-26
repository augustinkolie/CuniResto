// components/SignInButton.jsx

import React from 'react';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../utils/firebase'; // Assurez-vous que le chemin est correct

const SignInButton = () => {

    // 1. Définir le fournisseur de connexion (Google)
    const provider = new GoogleAuthProvider();

    // 2. Fonction qui gère la connexion
    const signInWithGoogle = async () => {
        try {
            // Ouvre la fenêtre pop-up de connexion Google
            await signInWithPopup(auth, provider);

            // La connexion a réussi !
            alert("Connexion réussie !");

            // TODO : Rediriger l'utilisateur ou mettre à jour l'état de l'application
        } catch (error) {
            // Gérer les erreurs (ex: l'utilisateur a fermé la pop-up)
            console.error("Erreur de connexion Google:", error);
            alert("Erreur de connexion. Veuillez réessayer.");
        }
    };

    return (
        <button
            onClick={signInWithGoogle}
            style={{
                padding: '10px 20px',
                fontSize: '16px',
                cursor: 'pointer',
                backgroundColor: '#4285F4', // Couleur Google
                color: 'white',
                border: 'none',
                borderRadius: '5px'
            }}
        >
            Se connecter avec Google
        </button>
    );
};

export default SignInButton;            