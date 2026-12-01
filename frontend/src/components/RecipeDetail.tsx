import { Typography, Box, Stack, IconButton, Button } from "@mui/material";
import type { Recipe } from "../models/recipe";

// Importation du hook d'état React
// S17 : Ajout de useEffect pour les effets de bord
import { useState, useEffect } from "react";

// Importation des icônes de décrémentation et d'incrémentation
import RemoveIcon from "@mui/icons-material/Remove";
import AddIcon from "@mui/icons-material/Add";

// Interface définissant les propriétés attendues par le composant RecipeDetail
interface RecipeDetailProps {
	recipe: Recipe;
}

const RecipeDetail = ({ recipe }: RecipeDetailProps) => {
	// Déclaration de l'état local pour gérer l'affichage ou le masquage des étapes
	const [showSteps, setShowSteps] = useState(true);

	// Déclaration de l'état local des portions, initialisé avec la valeur de la recette
	const [servings, setServings] = useState(recipe.servings);

	// Calcul du ration pour adapter les quantités d'ingrédients selon les portions choisies
	const ratio = servings / recipe.servings;

	// S18 Exercice filé (Optionnel) : État local pour le temps restant du minuteur (en secondes)
	const [timeLeft, setTimeLeft] = useState(recipe.cookTime * 60);

	// S18 Exercice filé (Optionnel) : État local pour contrôler la marche/arrêt du minuteur
	const [isRunning, setIsRunning] = useState(false);

	// S17 Consigne 1 : Synchronisation du titre de l'onglet avec la recette affichée
	useEffect(() => {
		document.title = `${recipe.title} - MiamMiam`;
		
		// Fonction de nettoyage : remise du titre par défaut quand on quitte la page de détail
		return () => {
			document.title = "MiamMiam";
		};
	}, [recipe.title]); // Dépendance : ne s'exécute que si le titre de la recette change

	useEffect(() => {
		if (!isRunning) return;

		const intervalId = setInterval(() => {
			setTimeLeft((prev => {
				if (prev <= 1){
					setIsRunning(false); // Arrête le minuteur à 0
					return 0;
				}
				return prev - 1;
			}))
		}, 1000)

		return () => clearInterval(intervalId);
	}, [isRunning]); // Dépendance corrigée

	// S18 Exercice filé (Optionnel) : Formatage du temps en MM:SS pour un affichage lisible
	const formatTime = (seconds: number) => {
		const mins = Math.floor(seconds / 60);
		const secs = seconds % 60;
		return `${mins}:${secs.toString().padStart(2, "0")}`;
	}

	return (
		// Conteneur principal avec une marge supérieure de 4 unités (32px)
		<Box sx={{ mt: 4 }}>
			{/* Titre principal de la recette */}
			<Typography variant="h4" gutterBottom>
				{recipe.title}
			</Typography>

			{/* S18 Exercice filé (Optionnel) : Affichage et contrôles du minuteur de cuisson */}
			<Stack direction={"row"} spacing={1} sx={{alignItems: "center", mb: 2, mt: 2}}>
				<Typography variant="h6" color={timeLeft === 0 ? "error" : "primary" }>
					{formatTime(timeLeft)}
				</Typography>

				<Button
					variant="contained"
					onClick={() => setIsRunning((prev) => !prev)}
					disabled={timeLeft === 0} // Désactive le bouton quand le temps est écoulé
				>
					{isRunning ? "Pause" : "Démarrer"}	
				</Button>

				<Button
					variant="outlined"
					onClick={() => {
						setIsRunning(false); // Arrête le minuteur
						setTimeLeft(recipe.cookTime * 60) // Réinitialise au temps de cuisson d'origine
					}}	
				>
					Réinitialiser
				</Button>
			</Stack>


			{/* Description de la recette */}
			<Typography variant="body1" sx={{ mb: 2 }}>
				{recipe.description}
			</Typography>

			{/* Informations sur le temps, la cuisson et les portions */}
			<Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
				Préparation : {recipe.prepTime} min | Cuisson : {recipe.cookTime} min | Portions : {recipe.servings}
			</Typography>

			{/* Sélecteur de portions interactif */}
			<Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 2 }}>
				{/* Bouton de la décrémentation, désactivé si les portions sont égales ou inférieures à 1 */}
				<IconButton
					// Empêche le nombre de portions de descendre en dessous de 1
					onClick={() => setServings((prev) => Math.max(1, prev - 1))}
					disabled={servings <= 1}
					aria-label="Moins"
				>
					<RemoveIcon />
				</IconButton>

				{/* Affichage du nombre de portions actuel */}
				<Typography>{servings} personnes</Typography>

				{/* Bouton d'incrémentation des portions */}
				<IconButton onClick={() => setServings((prev) => prev + 1)} aria-label="Plus">
					<AddIcon />
				</IconButton>
			</Stack>

			{/* Section des ingrédients sous forme de liste non ordonnée */}
			<Typography variant="h6">Ingrédients</Typography>
			<ul>
				{recipe.ingredients.map((ing, index) => (
					<li key={index}> {/* Clé stable pour une liste statique en lecture */}
						{/* Multiplie la quantité initiale par le ratio et arrondit 1 décimale max */}
						{(ing.quantity * ratio).toFixed(1)} {ing.unit} {ing.name}
					</li>
				))}
			</ul>

			{/* Bouton pour basculer l'affichage de la section des étapes */}
			<Button variant="outlined" sx={{ mt: 2, mb: 1 }} onClick={() => setShowSteps((prev) => !prev)}>
				{showSteps ? "Masquer les étapes" : "Afficher les étapes"}
			</Button>

			{/* Affichage conditionnel de la section des étapes selon l'état showSteps */}
			{showSteps && (
				<Box>
					{/* Titre de la section des étapes */}
					<Typography variant="h6" sx={{ mt: 2 }}>
						Étapes
					</Typography>
					{/* Liste ordonnée des étapes de préparation */}
					<ol>
						{recipe.steps.map((step, index) => (
							<li key={index}>{step}</li>
						))}
					</ol>
				</Box>
			)}
		</Box>
	);
};

export default RecipeDetail;