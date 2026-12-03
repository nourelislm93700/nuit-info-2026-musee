// Point d'entrée du front : frise, salles et visite guidée.
// Les données viennent de l'API du backend (GET /api/oeuvres) ou, en secours, de js/data.js.

// Relatif : marche quand Spring Boot sert le site (http://localhost:8080).
const API_URL = "/api/oeuvres";

async function chargerOeuvres() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(res.status);
    return await res.json();
  } catch {
    return window.OEUVRES || [];
  }
}

chargerOeuvres().then((oeuvres) => {
  console.log(`${oeuvres.length} œuvres chargées`);
  // À compléter : afficher la frise, les cartels et la visite guidée.
});
