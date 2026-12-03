# Runbook — Migrations Production, lot 2 (activités, essai gratuit, révocation)

- **Statut :** PROJET, mis à jour le 3 décembre 2026 (ajout de 2b′, PR #149). Rien n'a été appliqué. Aucune étape n'est autorisée tant que le propriétaire ne l'a pas validée par écrit.
- **Base de Production :** `ollodwinjhmqsczdtiom`. **Base DEV :** `gcqzeywtphlwupzrmusi`.
- **Procédure de référence :** `docs/RUNBOOK_PRODUCTION_PHASE2.md` (CLI `supabase@3.0.0`, `--remote` explicite, confirmation interactive, sauvegarde + restauration testée, aucun `--yes`, application exécutée par le propriétaire lui-même). Toutes ses règles s'appliquent ici.

## 0. Périmètre

| Lot | Migration | Effet |
|---|---|---|
| 2a | `20261127110954_company_activity_codes.sql` | Colonne `companies.activity_codes` (défaut vide, contrainte CHECK) et fonction `create_company_with_activities` |
| 2b | `20261201114058_account_trial_access_control.sql` | Tables privées `app.account_access` et `app.company_billing_accounts`, remplacement de `app.has_permission`, trigger `companies_start_trial`, RPC `get_company_access_status`, `search_path` de deux fonctions |
| 2b′ | `20261201195455_revoke_service_role_company_access_status.sql` | Retire `EXECUTE` de `service_role` sur `get_company_access_status` (même contenu et même version que DEV). **À appliquer immédiatement après 2b**, car la fonction n'existe qu'après 2b |

**Hors lot (ne pas appliquer maintenant) :** `projects_core`, `projects_weighted_progress`, `projects_btp_contract_lifecycle`, `fix_project_tasks_select_policy`. La migration `revoke_excess_authenticated_project_table_privileges`, présente seulement sur DEV et absente du dépôt, concerne uniquement Projets et reste à traiter avec ce module. Le module Projets reste fermé par `POLYGEST_PROJECTS_ENABLED` (absent).

Empreintes SHA-256 des fichiers du lot (à recalculer le jour J, STOP si différence) :

- 2a : `7e1a05ae702342ee9e70258ca611b99ff93f4e0ee81aa82e542c9cc089d85439`
- 2b : `670a89ad64c807ab883767695ffa13eb7109ee359d7a8be8544beb0d8b6ecdfc`
- 2b′ : `67f25d5c752bd896286af8538e6fb302f67372401cb99e46936fc4eba57a7fbd`

## 1. Relevé de Production du 3 décembre 2026 (lecture seule)

- 23 migrations appliquées, 30 dans le dépôt. Les 7 manquantes sont celles du §0 (2a, 2b, 2b′ et les 4 de Projets).
- `20261201160921_harden_internal_table_service_role_access` est **déjà appliquée** en Production.
- Prérequis du lot vérifiés : `create_company(text, text, text, text, text)` présente ; schéma `app` et fonctions `audit_no_change`, `touch_updated_at`, `has_permission`, `log_event` présentes ; aucun objet de l'essai déjà créé ; 0 entreprise sans propriétaire actif (la migration 2b s'arrête sinon) ; 2 propriétaires actifs distincts ; 2 événements `company.created`.
- Le 3 décembre, DEV contient déjà 2a, 2b et la révocation 2b′ (versions de 2b et du durcissement différentes du dépôt, contenu équivalent) : DEV tient lieu de validation, il n'y a rien à y rejouer.
- L'application déployée **n'appelle pas** `get_company_access_status` : la migration 2b n'a pas d'effet visuel, seulement sur les droits d'écriture.

## 2. Point bloquant à trancher : ordre des versions

La migration 2b (`…114058`) est **plus ancienne** que la migration de durcissement déjà appliquée (`…160921`). Le CLI la refusera comme « hors ordre ».

- **Option retenue (recommandée) : `db push --include-all` depuis un worktree figé** ne contenant que les migrations du lot. Les versions du dépôt, de DEV et de Production restent identiques.
- Option écartée : renommer la migration avec une version plus récente. Cela créerait un écart de versions avec DEV.
- `migration repair` reste **interdit** (règle 9 du runbook Phase 2).

Comme `--include-all` applique toute migration locale absente de la base distante, le **worktree doit être figé** : il ne contient que les 23 migrations déjà appliquées plus celles du lot en cours (2b′ n'y est ajoutée qu'avec 2b). Les 4 migrations Projets en sont **absentes**. Le dry-run doit proposer exactement la liste attendue, sinon **STOP**.

## 3. Préparation (avant la fenêtre)

1. PR #146 et #147 déployées ; `/dashboard` répond sans erreur (fait le 3 décembre).
2. Variables Vercel Production : `POLYGEST_COMPANY_ACTIVITIES_ENABLED` et `POLYGEST_PROJECTS_ENABLED` **absentes**. Preview et Development sans variables Supabase (confirmé).
3. Lot 2a et 2b rejoués sur DEV (`gcqzeywtphlwupzrmusi`) avec relevé avant/après. DEV est un rattrapage, pas une preuve pour Production.
4. Fenêtre calme choisie ; propriétaire seul opérateur.
5. Sauvegarde fraîche de Production (`scripts/backup-db.sh`, dossier protégé hors dépôt, empreinte SHA-256) puis restauration testée dans la base jetable locale (`scripts/test-restore.sh`). **STOP** si la restauration échoue.
6. Worktree propre du commit de référence, avec vérification des empreintes du §0 et absence des migrations Projets.

## 4. Lot 2a — activités

### 4.1 Application (par le propriétaire, terminal interactif)

```powershell
npx supabase@3.0.0 --version                              # doit afficher 3.0.0
npx supabase@3.0.0 migration list --remote=ollodwinjhmqsczdtiom
npx supabase@3.0.0 db push --dry-run --remote=ollodwinjhmqsczdtiom
```

Le dry-run doit proposer **uniquement** `20261127110954_company_activity_codes.sql`. Sinon **STOP**. Puis `db push --remote=ollodwinjhmqsczdtiom` sans `--yes`, confirmation manuelle après contrôle de la cible.

### 4.2 Contrôles après application (lecture seule)

- `companies.activity_codes` existe, `NOT NULL`, défaut `{}` ; contrainte `companies_activity_codes_valid_check` présente.
- Les 2 entreprises existantes ont `activity_codes = {}`.
- `public.create_company_with_activities(text, text, text, text, text, text[])` existe, `SECURITY DEFINER`, `EXECUTE` accordé à `authenticated` seul (ni `anon`, ni `PUBLIC`).
- `/dashboard` et Clients, Fournisseurs, Devis, Dépenses, Membres répondent sans erreur.
- Journaux Supabase : aucune erreur 400 ou 5xx sur `companies`.

### 4.3 Activation du drapeau (étape séparée, autorisation distincte)

Ajouter `POLYGEST_COMPANY_ACTIVITIES_ENABLED=true` **en Production uniquement**, redéployer, puis créer une entreprise de test avec 1 activité et vérifier `activity_codes` en lecture seule. Nommer l'entreprise de test de façon reconnaissable ; sa suppression exige une autorisation distincte.

### 4.4 Retour arrière 2a

- Avant activation du drapeau : retirer le drapeau suffit, la colonne vide est inoffensive. Le code déployé reste compatible.
- Si l'objet doit être retiré : **migration corrective additive** (PR + CI) supprimant la fonction, la contrainte puis la colonne. Ne pas exécuter de SQL manuel. La suppression de la colonne détruit les activités saisies depuis l'activation.
- Incident grave : restauration de la sauvegarde, décision du propriétaire uniquement.

## 5. Lot 2b — essai gratuit (seulement après validation complète de 2a)

### 5.1 Effets à connaître avant d'autoriser

- **Les 2 propriétaires actifs existants deviennent `legacy`** : écriture illimitée, sans essai. La migration s'arrête si une entreprise n'a pas de propriétaire actif.
- **Chaque entreprise reçoit un compte de facturation** (créateur d'origine si encore propriétaire, sinon propriétaire le plus ancien).
- **`app.has_permission` change** : lecture et export restent inchangés ; toute autre action exige que le compte de facturation ait l'accès en écriture (`legacy`, `active`, ou `trial` non expiré). Un compte de facturation absent bloque l'écriture (échec fermé).
- **Tout nouveau compte** reçoit un essai de 14 jours à sa première entreprise ; après expiration, l'écriture est bloquée et la création d'entreprise refusée. Un membre non propriétaire dépend du compte de facturation de l'entreprise.
- **Trigger sur `companies`** : toute insertion sans `auth.uid()` (script d'administration, import) est refusée.
- **`get_company_access_status`** : `EXECUTE` accordé à `authenticated` ; 2b seule laisserait `service_role` exécuter la fonction par défaut (gravité faible, l'appel avec `auth.uid()` nul échoue). 2b′ le retire.
- La transaction (`begin … commit`) est atomique : un échec n'applique rien.

### 5.2 Application

Même procédure que le §4.1, avec `db push --include-all --dry-run` puis `db push --include-all`, sans `--yes`. Le dry-run doit proposer **exactement deux migrations, dans cet ordre** : `20261201114058_account_trial_access_control.sql`, puis `20261201195455_revoke_service_role_company_access_status.sql`. Tout autre contenu ou ordre : **STOP**.

Chaque migration est une transaction atomique. Si la commande échoue, **ne pas la relancer** : relevé distant en lecture seule (`migration list`), puis décision du propriétaire.

### 5.3 Contrôles après application (lecture seule)

- `app.account_access` : 2 lignes `legacy` ; `app.company_billing_accounts` : 2 lignes (une par entreprise).
- Trigger `companies_start_trial` présent ; RLS activé et aucun privilège pour `anon`, `authenticated`, `service_role` sur les deux tables privées.
- Le propriétaire existant peut toujours créer et modifier un client, un devis, une dépense ; un membre en lecture seule reste en lecture seule.
- Création d'une entreprise avec un **second compte de test** : une ligne `trial` de 14 jours apparaît.
- `get_company_access_status` : `EXECUTE` pour `authenticated` seul ; `service_role`, `anon` et `PUBLIC` sans droit (`has_function_privilege`).
- Journaux Supabase sans erreur `55000`, `42501` ou `28000` inattendue.

### 5.4 Retour arrière 2b et 2b′

2b′ : un retour arrière n'est pas souhaitable (il rouvrirait un droit inutile). Si 2b est annulé, 2b′ n'a plus d'objet.

Migration corrective additive : restaurer l'ancienne définition de `app.has_permission`, supprimer le trigger, la RPC et les deux tables privées. La définition d'origine est dans les migrations antérieures du dépôt (à relire le jour J). Restauration de sauvegarde seulement en dernier recours.

## 6. Interdits (rappel)

`db reset`, `migration repair`, `migration up/down`, `DROP`, `TRUNCATE`, restauration vers DEV ou Production, `--yes`, commande d'application déléguée à un agent, SQL d'écriture manuel sur une base hébergée, divulgation de clés ou de `DATABASE_URL`.

## 7. Décisions requises du propriétaire

1. ~~Valider l'option `--include-all` avec worktree figé (§2).~~ **Validé le 3 décembre 2026.**
2. ~~Valider que les propriétaires existants soient `legacy` (§5.1).~~ **Validé le 3 décembre 2026.**
3. Choisir la fenêtre et confirmer la sauvegarde et la restauration testée.
4. Autoriser chaque étape séparément : 2a, activation du drapeau, 2b avec 2b′.
