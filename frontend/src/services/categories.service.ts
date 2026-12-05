import type { Category } from "../models/category";

// URL de base de l'API de démo
const API_URL = "http://localhost:3001";

// Fonction asynchrone récupérant la liste de toutes les catégories
export const getCategories = async (): Promise<Category[]> => {
	// Envoi de la requête GET et attente de la réponse (en-têtes)
	const response = await fetch(`${API_URL}/categories`);

	// Vérification du statut HTTP (fetch ne rejette pas sur 400/500)
	if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);

	// Lecture et parsing (transformation du texte brut en objet) du corps de la réponse en JSON
	const data = await response.json();

	// Affirmation de type TypeScript (on fait confiance au contrat API)
	return data as Category[];
};

// Fonction asynchrone récupérant une catégorie spécifique par son ID
export const getCategory = async (id: number): Promise<Category> => {
	// Envoi de la requête GET et attente de la réponse (en-têtes)
	const response = await fetch(`${API_URL}/categories/${id}`);

	// Vérification du statut HTTP (fetch ne rejette pas sur 400/500)
	if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);

	// Lecture et parsing (transformation du texte brut en objet) du corps de la réponse en JSON
	const data = await response.json();

	// Affirmation de type TypeScript (on fait confiance au contrat API)
	return data as Category;
};
