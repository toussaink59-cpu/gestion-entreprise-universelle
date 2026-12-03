# Guide — Sauvegarde et restauration à blanc avant le lot 2

- **Usage :** à suivre **par le propriétaire**, dans son terminal, avant l'étape 2a de `docs/RUNBOOK_PRODUCTION_LOT2.md`.
- **Référence détaillée :** `docs/RUNBOOK_PRODUCTION_PHASE2.md` §2.4 (sauvegarde) et §2.5 (restauration à blanc). Ce guide en est le résumé ; en cas de différence, le runbook Phase 2 fait foi.
- **Règle absolue :** l'URL de la base de Production est un secret. Ne la collez ni dans la discussion, ni dans un commit, ni dans une capture d'écran, ni dans un compte rendu. Je n'en ai pas besoin pour la suite.

## 0. Avant de commencer

- [ ] Environnement **WSL 2**, dans le système de fichiers Linux (pas sous `/mnt/c`), pour que les permissions `700` et `600` s'appliquent vraiment.
- [ ] `pg_dump` et `psql` installés (`pg_dump --version` : version majeure égale ou supérieure à celle de Supabase).
- [ ] Laboratoire local Supabase de restauration démarré (`npx supabase@3.0.0 status`, relever uniquement l'hôte et le port PostgreSQL).
- [ ] Un dossier de travail protégé **hors du dépôt**, par exemple `~/polygest-sauvegardes`.
- [ ] Dépôt à jour (`main` contient `scripts/backup-db.sh` et `scripts/restore-db.sh`).
- [ ] Vous avez l'**URL directe** de Production (Supabase → Settings → Database → Connection string → *Direct connection*, **pas** le pooler).

## 1. Sauvegarde de Production

```bash
mkdir -p ~/polygest-sauvegardes && chmod 700 ~/polygest-sauvegardes
cd ~/polygest-sauvegardes            # le dossier ./backups sera créé ici, pas dans le dépôt

read -rsp 'DATABASE_URL directe Production : ' DATABASE_URL; printf '\n'
export DATABASE_URL
bash /chemin/vers/gestion-entreprise-universelle/scripts/backup-db.sh
unset DATABASE_URL                   # toujours, même en cas d'échec
```

Le script annonce le fichier créé : `./backups/backup_gestion_db_<horodatage>_<pid>.sql`.
**STOP** si le script signale une erreur ou une sauvegarde vide.

Empreinte (remplacez par le chemin exact annoncé, sans les marqueurs `<…>`) :

```bash
BACKUP_FILE="$HOME/polygest-sauvegardes/backups/backup_gestion_db_AAAAMMJJ_HHMMSS_PID.sql"
sha256sum -- "$BACKUP_FILE" > "$BACKUP_FILE.sha256" && chmod 600 "$BACKUP_FILE.sha256"
sha256sum -c "$BACKUP_FILE.sha256"   # doit afficher : OK
ls -l "$BACKUP_FILE"                 # droits attendus : -rw------- (600)
```

## 2. Restauration à blanc (base jetable locale uniquement)

**Jamais** dans Production, DEV ou la base `postgres` locale. Cible unique : `verify_restore` sur `127.0.0.1` ou `localhost`.

1. Créer la base : `psql "<URL admin locale, base postgres>" -c 'CREATE DATABASE verify_restore;'`. Si elle existe déjà : **STOP**, ne pas la supprimer pour contourner.
2. Restaurer avec le script (refuse toute cible non vide) :

```bash
read -rsp 'DATABASE_URL LOCALE (…/verify_restore) : ' DATABASE_URL; printf '\n'
case "$DATABASE_URL" in
  postgres*://*@127.0.0.1:*/verify_restore|postgres*://*@localhost:*/verify_restore) ;;
  *) echo 'STOP : la cible doit être verify_restore en local.'; unset DATABASE_URL; exit 1 ;;
esac
export DATABASE_URL
bash /chemin/vers/gestion-entreprise-universelle/scripts/restore-db.sh "$BACKUP_FILE"
```

3. Contrôler (lecture seule) puis `unset DATABASE_URL` :

```bash
psql --no-password -v ON_ERROR_STOP=1 "$DATABASE_URL" -c "
select 'companies' t, count(*) from public.companies union all
select 'company_memberships', count(*) from public.company_memberships union all
select 'users', count(*) from public.users union all
select 'customers', count(*) from public.customers union all
select 'suppliers', count(*) from public.suppliers union all
select 'quotes', count(*) from public.quotes union all
select 'quote_lines', count(*) from public.quote_lines union all
select 'invoices', count(*) from public.invoices union all
select 'invoice_lines', count(*) from public.invoice_lines union all
select 'expenses', count(*) from public.expenses union all
select 'documents', count(*) from public.documents union all
select 'audit_events', count(*) from public.audit_events order by 1;"
```

## 3. Valeurs attendues (relevé Production du 3 décembre 2026, 09:50 UTC)

| Table | Lignes |
|---|---|
| audit_events | 15 |
| companies | 2 |
| company_memberships | 4 |
| customers | 1 |
| documents | 0 |
| expenses | 1 |
| invoice_lines | 0 |
| invoices | 0 |
| quote_lines | 3 |
| quotes | 1 |
| suppliers | 1 |
| users | 3 |

Si vous avez créé ou modifié des données entre ce relevé et la sauvegarde (par exemple une entreprise de test), je referai le relevé le jour J. Toute différence inexpliquée : **STOP**.

Contrôler aussi, dans la base restaurée : le RLS est activé sur `companies`, `quotes`, `invoices` ; les rôles `anon`, `authenticated`, `service_role` existent ; la colonne `activity_codes` est **absente** de `companies` (état actuel de Production, avant 2a).

## 4. Critères de réussite (tous obligatoires)

- [ ] Sauvegarde non vide, droits `600`, `sha256sum -c` = OK.
- [ ] Restauration terminée sans erreur dans `verify_restore`.
- [ ] Les 12 comptages correspondent au §3.
- [ ] RLS actif, rôles présents, `activity_codes` absente.
- [ ] `DATABASE_URL` désactivée (`unset`) et aucune URL consignée.

Un seul critère manquant : **STOP**. Ne pas lancer 2a. Dites-moi lequel, sans envoyer l'URL ni le contenu de la sauvegarde.

## 5. Après la validation

- Conserver la sauvegarde et son empreinte hors dépôt, accès restreint. **Ne jamais les commiter.**
- Si plus d'une journée s'écoule avant 2a, ou si des données changent : refaire la sauvegarde et la restauration à blanc.
- Supprimer `verify_restore` après le lot 2, sur votre décision (le laboratoire local est jetable).
- Dites-moi « sauvegarde validée » : je refais alors le relevé de Production en lecture seule et j'autorise la préparation de 2a (dossier de travail figé, dry-run).
