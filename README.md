# Cuisenaire

Jeu web de calcul avec des réglettes Cuisenaire, pour de jeunes adultes avec un trouble du spectre de l'autisme (TSA).

Le projet est mené en Scrum et sert aussi de fil rouge à une formation à l'agilité.

## Utiliser le jeu

Le jeu s'ouvre dans un navigateur récent (Chrome, Firefox, Edge), sans compte ni installation, à l'adresse publiée par GitHub Pages.

## Organisation du travail

- Backlog et sprints : projet Jira `CUIS`.
- Une branche par story, nommée avec la clé Jira : `CUIS-5-reserve-reglettes`.
- Messages de commit préfixés par la clé Jira : `CUIS-5 Dessiner les 10 réglettes`.
- Une pull request par story, fusionnée dans `main` quand la Definition of Done est remplie.
- Chaque fusion dans `main` est déployée automatiquement sur GitHub Pages.

## Technique

Une seule page web en HTML, CSS et JavaScript, sans framework ni étape de compilation. Les réglages sont enregistrés dans le navigateur (`localStorage`).
