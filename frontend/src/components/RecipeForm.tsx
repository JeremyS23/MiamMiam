import {
	Alert,
	Button,
	CircularProgress,
	IconButton,
	MenuItem,
	Rating,
	Stack,
	TextField,
	Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
// S17 : Ajout de useEffect et useRef pour les effets de bord
import { useState, type ChangeEvent, type SyntheticEvent, type FormEvent } from "react";
import type { NewRecipe } from "../models/recipe";

import { useRecipeDraft } from "../hooks/useRecipeDraft";
import { useCategories } from "../hooks/useCategories";

// Interface pour les propriétés du composant
interface RecipeFormProps {
	onAdd: (recipe: NewRecipe) => void;
}

// Composant de création de recette
const RecipeForm = ({ onAdd }: RecipeFormProps) => {
	// Destructuration des catégories, de l'état de chargement et des erreurs retournés par le hook
	const { categories, loading, error } = useCategories();
	
	// Consommer le hook personnalisé pour obtenir l'état et les actions du brouillon
	const {
		form,
		setForm,
		ingredients,
		steps,
		addStep,
		removeStep,
		updateStep,
		moveStepUp,
		moveStepDown,
		addIngredient,
		removeIngredient,
		updateIngredient,
		clearDraft,
	} = useRecipeDraft();
	
	// État pour suivre si le formulaire a déjà été soumis au moins une fois
	const [submitted, setSubmitted] = useState(false);

	// Règles de validation déduites de l'état
	const titleError = form.title.trim().length < 3;

	const prepTimeError = form.prepTime === "" || Number(form.prepTime) < 0;

	const servingsError = form.servings.trim() === "" || Number(form.servings) < 1;

	const categoryError = form.categoryId === "";

	// Règles de validation pour les listes dynamiques
	const ingredientsError =
		ingredients.length === 0 || ingredients.some((ing) => ing.name.trim() === "" || Number(ing.quantity) <= 0);

	const stepsError = steps.length === 0 || steps.some((step) => step.text.trim() === "");

	// Indique si l'ensemble du formulaire est valide
	const isValid = !titleError && !prepTimeError && !servingsError && !categoryError && !ingredientsError && !stepsError;

	// Handler unique pour màj. dynamiquement l'état du formulaire
	const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		const { name, value } = event.target;
		setForm({ ...form, [name]: value });
	};

	// GESTION DE LA SOUMISSION DU FORMULAIRE ET CONVERSION DES DONNÉES NUMÉRIQUE
	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		// Empêche le rechargement natif de la page web lors de la soumission du formulaire
		event.preventDefault();

		// Passe à l'état true pour signaler qu'une tentative de soumission a eu lieu et afficher les erreurs visuelles
		setSubmitted(true);

		// Arrête l'exécution de la fonction si le formulaire contient des erreurs (garde fou)
		if (!isValid) return;

		// Convertit les chaînes de l'état en nombres pour correspondre au format numérique attendu par le modèle
		const newRecipe = {
			...form,
			prepTime: Number(form.prepTime),
			cookTime: Number(form.cookTime),
			servings: Number(form.servings),
			difficulty: Number(form.difficulty),
			categoryId: Number(form.categoryId),
			tags: [],
			ingredients: ingredients.map((ing) => ({
				name: ing.name,
				quantity: Number(ing.quantity),
				unit: ing.unit,
			})),
			steps: steps.map((step) => step.text),
		};

		// Appel de la fonction transmise par le parent
		onAdd(newRecipe);

		// Utiliser la fonction du hook pour réinitialiser l'état et le stockage en une seule fois
		clearDraft();

		// Remet l'état de soumission à false pour effacer les messages d'erreur rouges
		setSubmitted(false);
	};


	// Pendant le chargement : afficher un CircularProgress
	if (loading) return <CircularProgress />;

	// En cas d'erreur : afficher une Alert
	if (error) return <Alert severity="error">Impossible de charger les catégories : {error}</Alert>;

	// Sinon : afficher un formulaire
	return (
		// Transforme le Stack en balise <form> HTML et intercepte sa soumission via handleSubmit
		<Stack component="form" spacing={2} sx={{ mb: 4 }} onSubmit={handleSubmit}>
			<TextField
				label="Titre"
				name="title"
				value={form.title}
				onChange={handleChange}
				error={submitted && titleError}
				helperText={submitted && titleError ? "Au moins 3 caractères : " : ""}
			/>
			<TextField label="Description" name="description" value={form.description} onChange={handleChange} />
			<TextField label="Url de l'image" name="imageUrl" value={form.imageUrl} onChange={handleChange} />
			<TextField
				label="Préparation (min)"
				name="prepTime"
				type="number"
				value={form.prepTime}
				onChange={handleChange}
				error={submitted && prepTimeError}
				helperText={submitted && prepTimeError ? "Le temps doit être positif ou nul : " : ""}
			/>
			<TextField label="Cuisson (min)" name="cookTime" type="number" value={form.cookTime} onChange={handleChange} />
			<TextField
				label="Portions"
				name="servings"
				type="number"
				value={form.servings}
				onChange={handleChange}
				error={submitted && servingsError}
				helperText={submitted && servingsError ? "Au moins une portion requise : " : ""}
			/>
			<Stack spacing={1}>
				<Typography component="legend"> Difficulté</Typography>
				<Rating
					name="difficulty"
					value={form.difficulty ? Number(form.difficulty) : 0}
					onChange={(_event: SyntheticEvent, newValue: number | null) => {
						setForm({ ...form, difficulty: newValue ? String(newValue) : "" });
					}}
				/>
			</Stack>
			<TextField
				select
				label="Catégorie"
				name="categoryId"
				value={form.categoryId}
				onChange={handleChange}
				error={submitted && categoryError}
				helperText={submitted && categoryError ? "Veuillez choisir une catégorie : " : ""}
			>
				{categories.map((cat) => (
					<MenuItem key={cat.id} value={String(cat.id)}>
						{cat.name}
					</MenuItem>
				))}
			</TextField>

			<Typography variant="h6">Ingrédients</Typography>
			{ingredients.map((ingredient) => (
				<Stack key={ingredient.key} direction="row" spacing={1}>
					<TextField
						label="Ingrédient"
						value={ingredient.name}
						onChange={(e) => updateIngredient(ingredient.key, "name", e.target.value)}
					/>
					<TextField
						label="Quantité"
						value={ingredient.quantity}
						onChange={(e) => updateIngredient(ingredient.key, "quantity", e.target.value)}
					/>
					<TextField
						label="Unité"
						value={ingredient.unit}
						onChange={(e) => updateIngredient(ingredient.key, "unit", e.target.value)}
					/>
					<IconButton onClick={() => removeIngredient(ingredient.key)} aria-label="Retirer">
						<DeleteIcon />
					</IconButton>
				</Stack>
			))}
			{submitted && ingredientsError && (
				<Typography color="error" variant="caption">
					Ajoutez au moins un ingrédient valide (nom et quantité positive).
				</Typography>
			)}
			<Button variant="outlined" size="small" onClick={addIngredient} sx={{ alignSelf: "flex-start" }}>
				Ajouter un ingrédient
			</Button>

			<Typography variant="h6">Étapes de préparation</Typography>
			{steps.map((step, index) => (
				<Stack key={step.key} direction="row" spacing={1}>
					<TextField
						label={`Étape ${index + 1}`}
						value={step.text}
						onChange={(s) => updateStep(step.key, s.target.value)}
					/>
					<Button size="small" variant="outlined" disabled={index === 0} onClick={() => moveStepUp(index)}>
						↑
					</Button>
					<Button
						size="small"
						variant="outlined"
						disabled={index === steps.length - 1}
						onClick={() => moveStepDown(index)}
					>
						↓
					</Button>
					<IconButton onClick={() => removeStep(step.key)} aria-label="Retirer l'étape">
						<DeleteIcon />
					</IconButton>
				</Stack>
			))}
			{submitted && stepsError && (
				<Typography color="error" variant="caption">
					Ajoutez au moins une étape de préparation non vide.
				</Typography>
			)}
			<Button variant="outlined" size="small" onClick={addStep} sx={{ alignSelf: "flex-start" }}>
				Ajouter une étape
			</Button>

			{/* S17 Consigne 6 : Ajout des boutons d'action groupés */}
			<Stack direction="row" spacing={2} sx={{ justifyContent: "center", mt: 2 }}>
				<Button type="submit" variant="contained" size="small">
					Créer la recette
				</Button>
				<Button variant="outlined" color="error" size="small" onClick={clearDraft}>
					Effacer le brouillon
				</Button>
			</Stack>
		</Stack>
	);
};

export default RecipeForm;
