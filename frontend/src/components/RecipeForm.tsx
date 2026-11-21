import { Button, IconButton, MenuItem, Rating, Stack, TextField, Typography } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
// S17 : Ajout de useEffect et useRef pour les effets de bord
import { useState, useEffect, useRef, type ChangeEvent, type SyntheticEvent, type FormEvent } from "react";
import { categories } from "../data/categories";
import type { NewRecipe } from "../models/recipe";

// S17 Consigne 5, 6 : Import des utilitaires de brouillon ET de l'interface RecipeFormData
import { loadRecipeDraft, saveRecipeDraft, clearRecipeDraft, type RecipeDraft, type RecipeFormData } from "../utils/storage";

// Interface pour la structure locale d'un ingrédient dans le formulaire
interface IngredientInput {
	key: number;
	name: string;
	quantity: string;
	unit: string;
}

// Interface pour la structure locale d'une étape de préparation
interface StepInput {
	key: number;
	text: string;
}

// Type union restreignant les champs modifiables d'un ingédient
type IngredientField = "name" | "quantity" | "unit"; // champs modifiables

// Interface pour les propriétés du composant
interface RecipeFormProps {
	onAdd: (recipe: NewRecipe) => void;
}

// Composant de création de recette
const RecipeForm = ({ onAdd }: RecipeFormProps) => {
	// S17 : Ref pour empêcher le useEffect de resauvegarder après une soumission
	const isSubmittingRef = useRef(false);

	// S17 Consigne 5 : Initialisation paresseuse à partir du stockage
	const initialDraft = loadRecipeDraft();

	// ÉTAPES
	// État local stockant la liste dynamiquement des étapes de préparation
	const [steps, setSteps] = useState<StepInput[]>(initialDraft?.steps ?? []);

	// Ajoute une nouvelle étape vide avec un identifiant unique
	const addStep = () => setSteps([...steps, { key: Date.now(), text: "" }]);

	// Supprime une étape en filtrant par sa clé unique
	const removeStep = (key: number) => setSteps(steps.filter((step) => step.key !== key));

	// Met à jour le texte de l'étape ciblée de manière immuable en copiant l'objet et modifiant 'text'
	const updateStep = (key: number, value: string) =>
		setSteps(steps.map((step) => (step.key === key ? { ...step, text: value } : step)));

	// Permet de remonter une étape dans la liste de manière immuable
	const moveStepUp = (index: number) => {
		if (index === 0) return; // Déjà tout en haut
		const newSteps = [...steps];
		const temp = newSteps[index];
		newSteps[index] = newSteps[index - 1];
		newSteps[index - 1] = temp;
		setSteps(newSteps);
	};

	// Permet de descendre une étape dans la liste de manière immuable
	const moveStepDown = (index: number) => {
		if (index === steps.length - 1) return; // Déjà tout en bas
		const newSteps = [...steps];
		const temp = newSteps[index];
		newSteps[index] = newSteps[index + 1];
		newSteps[index + 1] = temp;
		setSteps(newSteps);
	};

	// INGRÉDIENTS
	// État local stockant la liste dynamique des ingrédients saisis
	const [ingredients, setIngredients] = useState<IngredientInput[]>(initialDraft?.ingredients ?? []);

	// Ajoute un nouvel ingrédient avec un identifiant unique et des valeurs par défaut
	const addIngredient = () => setIngredients([...ingredients, { key: Date.now(), name: "", quantity: "", unit: " g" }]);

	// Supprime un ingrédient : filter conserve uniquement les éléments dont la clé est différente (!==) de celle ciblée
	const removeIngredient = (key: number) => setIngredients(ingredients.filter((ingredient) => ingredient.key !== key));

	// Met à jour un champ spécifique (field) de l'ingrédient ciblé en copiant l'objet via le spread operator
	const updateIngredient = (key: number, field: IngredientField, value: string) =>
		setIngredients(
			ingredients.map((ingredient) => (ingredient.key === key ? { ...ingredient, [field]: value } : ingredient)),
		);

	// État unique regroupant tout les champs du formulaire initialisés à "vide"
	const defaultForm: RecipeFormData = {
		title: "",
		description: "",
		imageUrl: "",
		prepTime: "",
		cookTime: "",
		servings: "",
		difficulty: "",
		categoryId: "",
	};

	// S17 Consigne 5 : Initialisation paresseuse typée sans conversion forcée (as)
	const [form, setForm] = useState<RecipeFormData>(initialDraft?.form ?? defaultForm);

	// État pour suivre si le formulaire a déjà été soumis au moins une fois
	const [submitted, setSubmitted] = useState(false);

	// S17 Consigne 5 : Synchronisation automatique du brouillon à chaque modification d'un des états
	useEffect(() => {
		// S17 : Si on vient de soumettre, on ne resauvegarde pas (le clear a déjà été fait)
		if (isSubmittingRef.current) {
			isSubmittingRef.current = false;
			return;
		}
		const draft: RecipeDraft = { form, ingredients, steps };
		saveRecipeDraft(draft);
	}, [form, ingredients, steps]);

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

		// S17 : Active le flag AVANT le clear pour empêcher le useEffect de resauvegarder
		isSubmittingRef.current = true;
		// S17 Consigne 6 : Nettoyage du stockage après succès
		clearRecipeDraft();

		// Réinitialise l'état du formulaire en remettant tous les champs à des chaînes vides
		setForm(defaultForm);

		// Réinitialise le tableau local des ingrédients pour vider la liste dynamique
		setIngredients([]);

		// Réinitialise le tableau local des étapes pour vider la liste dynamique
		setSteps([]);

		// Remet l'état de soumission à false pour effacer les messages d'erreur rouges
		setSubmitted(false);
	};

	// S17 Consigne 6 : Handler dédié pour effacer manuellement le brouillon
	const handleClearDraft = () => {
		// S17 : Active aussi le flag pour le bouton "Effacer le brouillon"
		isSubmittingRef.current = true;
		clearRecipeDraft();
		setForm(defaultForm);
		setIngredients([]);
		setSteps([]);
		setSubmitted(false);
	};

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
				<Button variant="outlined" color="error" size="small" onClick={handleClearDraft}>
					Effacer le brouillon
				</Button>
			</Stack>
		</Stack>
	);
};

export default RecipeForm;