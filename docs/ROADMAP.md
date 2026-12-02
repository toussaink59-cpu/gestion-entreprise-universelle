# Feuille de route PolyGest

**Date de référence :** 2 décembre 2026.  
**Orientation produit :** V1 généraliste pour les TPE/PME, avec lancement progressif et extensions financées par les premiers revenus.  
**Marché de lancement :** Burkina Faso ; interface française et anglaise.

Cette feuille de route applique le changement de stratégie décidé le 2 décembre 2026 et complète le [README](../README.md), qui constitue la page d'orientation du projet.

> **Important — statut du document :** cette feuille de route décrit le périmètre produit retenu et l'ordre de réalisation. Elle ne prouve pas qu'une fonctionnalité est codée, testée, déployée ou disponible en Production. Les obligations des cahiers des charges et avenants antérieurs restent applicables tant qu'une modification écrite n'a pas été formellement approuvée.

---

## 1. Nouvelle stratégie et règles de priorisation

La stratégie précédente consistait à atteindre un périmètre fonctionnel étendu avant toute commercialisation. Depuis le 2 décembre 2026, PolyGest adopte une stratégie de lancement plus progressive :

1. construire une V1 généraliste, cohérente et fiable pour les opérations quotidiennes d'une TPE/PME ;
2. valider les parcours essentiels, la sécurité, les obligations fiscales applicables et l'exploitation ;
3. lancer les abonnements avec un parcours de paiement initialement simple et vérifié ;
4. prioriser les fonctions avancées selon les besoins observés chez les premiers clients et les revenus ;
5. préserver les modules existants et la vision à long terme, sans les imposer comme prérequis au lancement.

Le produit vise différents secteurs : commerce, services, production, BTP et autres activités. Le socle commun ne doit pas dépendre d'un seul métier. Les fonctions spécialisées restent modulaires.

### 1.1 Catégories de périmètre

| Catégorie | Signification | Règle |
|---|---|---|
| **A — V1 indispensable** | Fonction sans laquelle la promesse commerciale de base n'est pas tenue | À réaliser, stabiliser et valider avant le lancement |
| **B — Après lancement** | Amélioration utile, mais non bloquante pour la première version commerciale | À prioriser selon les retours clients, les coûts et les revenus |
| **C — Long terme** | Domaine avancé ou spécialisé | À planifier lorsque le financement, la demande et les validations le justifient |

Ces catégories remplacent la priorisation opérationnelle précédente pour organiser le travail. Elles ne modifient pas automatiquement les engagements contractuels des documents existants.

### 1.2 Décisions de périmètre à formaliser

Deux décisions stratégiques créent une divergence avec les documents contractuels actuels :

- **Éditeur/BPU :** l'avenant n°2 v0.3 prévoit un éditeur tabulaire plus complet et un BPU comme conditions avant mise en service. Le périmètre intermédiaire retenu (BPU simple et collage de lignes, import CSV/XLSX reporté) exige une dérogation écrite ou un avenant approuvé avant de considérer l'exigence initiale comme remplacée.
- **Paie :** le cahier des charges et la roadmap antérieurs classent la paie de base en P0. La nouvelle stratégie la place en catégorie C, après lancement. Cette reclassification doit être formalisée par une modification écrite approuvée.

En attendant ces actes, les anciennes obligations ne doivent pas être considérées comme annulées. Le registre des décisions doit conserver la date, le décideur, le périmètre modifié et les conséquences contractuelles.

---

## 2. Périmètre fonctionnel cible

### 2.1 Catégorie A — V1 indispensable

| Domaine | Résultat attendu |
|---|---|
| Comptes et entreprises | Inscription, connexion, plusieurs entreprises par compte, membres et invitations |
| Accès et sécurité | Rôles et permissions côté serveur et base ; isolation stricte des données de chaque entreprise |
| Clients et fournisseurs | Fiches simples, recherche, consultation et archivage |
| Devis | Création, suivi des états, transmission, réponse et historique |
| Factures | Brouillons et factures définitives seulement après validation fiscale et technique du régime applicable |
| Règlements | Paiements complets et partiels ; montant encaissé, solde et état de règlement |
| Dépenses | Saisie des dépenses courantes, catégorisation et suivi |
| Indicateurs financiers | Distinction entre montants facturés, encaissés, dépenses, créances et montants restant à recevoir |
| Essai | Essai gratuit de 14 jours avec dates et états appliqués côté serveur |
| Abonnement | Offre et paiement via un moyen disponible ; vérification manuelle initiale et activation tracée |
| Exploitation | Sauvegardes restaurables, journalisation, surveillance, gestion des erreurs et support documenté |

La V1 doit privilégier la fiabilité et la lisibilité des parcours plutôt que la multiplication des modules. Une fonction ne peut être déclarée prête que lorsque ses critères d'acceptation, ses tests, ses permissions et son statut d'environnement sont vérifiés.

### 2.2 Catégorie B — Après lancement

Les lots suivants seront planifiés à partir des retours des clients et de la capacité financière :

- trésorerie avancée, comptes multiples, transferts et suivi détaillé ;
- budgets, engagements, rentabilité et analyses plus poussées ;
- stocks, dépôts, inventaires et mouvements ;
- achats et suivi avancé des fournisseurs ;
- CRM et suivi commercial approfondi ;
- projets, tâches, temps, coûts et avancement ;
- workflows et approbations avancées ;
- rapports personnalisés et automatisations ;
- automatisation des paiements récurrents et des abonnements ;
- intégrations bancaires ou Mobile Money, après validation des prestataires et des obligations associées.

### 2.3 Catégorie C — Long terme

- ressources humaines et paie complète ;
- comptabilité complète et rapprochement bancaire ;
- API publique et intégrations avancées ;
- gestion multi-sites avancée ;
- intelligence artificielle, BI et analyses avancées ;
- application mobile native et fonctionnement hors ligne ;
- automatisations et workflows complexes.

Ces sujets ne doivent pas retarder la V1, mais restent dans la vision produit.

### 2.4 Chantier transversal — internationalisation

La parité français/anglais reste obligatoire pour tout parcours livré. La langue, le pays légal, la devise, le fuseau horaire et le régime fiscal doivent rester des paramètres indépendants. Les adaptateurs réglementaires pays par pays seront planifiés selon les marchés réellement ciblés.

---

## 3. Éditeur de documents et BPU — périmètre intermédiaire retenu

Le périmètre de réalisation prioritaire est limité à :

- un BPU simple par entreprise, avec désignation, unité et prix ;
- la recherche et la sélection d'éléments du BPU dans les documents ;
- le collage de plusieurs lignes depuis un tableur ou un texte structuré ;
- un aperçu avec validation des lignes et des erreurs avant enregistrement ;
- le recalcul et la validation autoritaires côté serveur ;
- la conservation des valeurs historiques des documents déjà créés.

Sont reportés après le lancement :

- import de fichiers CSV/XLSX ;
- fonctions avancées de tableur et de manipulation multi-cellules ;
- workflows d'import complexes et automatisations associées.

Les critères d'acceptation du lot devront couvrir au minimum : exactitude des montants, unités et quantités, remises autorisées, erreurs de collage, doublons, limites de volume, permissions, isolation interentreprises, historique, affichage mobile et parité FR/EN.

**Condition documentaire préalable :** formaliser la dérogation à l'avenant n°2 v0.3. Jusqu'à son approbation, les critères contractuels plus ambitieux restent identifiés comme une divergence ouverte.

---

## 4. État de référence au 2 décembre 2026

Les informations de cette section séparent le code présent, les scénarios testés et la disponibilité réelle.

### 4.1 Parcours métier

| Domaine | État connu | Travail restant pour la V1 |
|---|---|---|
| Authentification et multi-entreprises | Socle applicatif présent dans le dépôt | Réconcilier le code et le schéma Production ; retester la création d'entreprise |
| Membres, rôles et invitations | Fonctions présentes dans le dépôt | Continuer les tests de permissions, révocation et isolation sur chaque parcours |
| Clients/fournisseurs | Premier module présent, avec archivage | Vérifier les parcours complets et les besoins V1 |
| Devis | Flux de brouillon, transmission, réponse et annulation motivée présent dans le code | Valider la disponibilité réelle et la conversion contrôlée en facture |
| Factures | Lot brouillons présent dans le code | Compléter émission définitive, snapshots, numérotation et validation fiscale avant activation |
| Règlements | Pas considéré comme livré dans l'état de référence | Construire paiements partiels/complets, rapprochement au solde et audit |
| Dépenses | Capacités encore limitées aux brouillons | Construire et valider la saisie de dépenses V1 |
| Tableau de bord financier | À compléter | Rapprocher les indicateurs des opérations effectivement enregistrées |
| Essai et abonnements | Cible commerciale, non réputée opérationnelle sur la seule base du cadrage | Réaliser le parcours, les contrôles serveur et les essais de bout en bout |
| BPU simple et collage de lignes | Périmètre retenu, pas une fonction réputée livrée | Construire et tester le lot intermédiaire |
| Modules B et C | Reportés | Reprioriser selon les besoins et revenus |

### 4.2 Factures brouillons et annulation des devis

Le dépôt contient un premier lot Factures brouillons : liste, création autonome ou depuis un devis accepté, consultation, modification des brouillons autonomes et abandon.

Les contrôles consignés le 19 novembre 2026 sur DEV ont confirmé :
- l'application de 20261116142111_invoice_quantity_finite_check ;
- l'application de 20261116203000_devis_annulation_accepte ;
- le test du brouillon de facture abandonné puis du devis accepté annulé avec motif ;
- la présence des événements d'audit correspondants dans le scénario testé.

Ces résultats ne démontrent ni l'émission fiscale, ni le fonctionnement complet des règlements, ni la disponibilité du module en Production. Le module doit rester fermé jusqu'à validation de ses dépendances et autorisation distincte.

### 4.3 Règle de statut

Chaque lot doit suivre séparément les états suivants :

1. spécifié ;
2. développé sur une branche ;
3. relu ;
4. testé localement ;
5. testé sur environnement non productif ;
6. déployé ;
7. activé ;
8. validé sur un parcours réel autorisé.

Un état ne doit jamais être déduit automatiquement du précédent. « Présent dans le dépôt » ne signifie pas « disponible en Production ».

---

## 5. Blocage technique — divergence entre le dépôt et Supabase Production

Un audit en lecture seule du 2 décembre 2026 a relevé un écart significatif entre les fichiers de migration du dépôt et les historiques des bases hébergées. Aucun SQL de correction, migration, réparation d'historique ou changement de configuration n'a été exécuté dans le cadre de cet audit.

### 5.1 Historique des migrations observé

À la date de l'audit :

- dépôt sur la branche principale : 29 fichiers de migration ;
- historique Supabase Production : 22 migrations ;
- historique DEV : 30 migrations.

Sept migrations présentes dans le dépôt n'étaient pas enregistrées comme appliquées en Production :

- 20261127110954_company_activity_codes
- 20261127170718_projects_core
- 20261130124310_projects_weighted_progress
- 20261130163316_projects_btp_contract_lifecycle
- 20261201114058_account_trial_access_control
- 20261201160921_harden_internal_table_service_role_access
- 20261201173038_fix_project_tasks_select_policy

DEV contenait en outre une migration absente du dépôt :

- 20261201195455_revoke_service_role_company_access_status

Trois migrations DEV utilisaient des horodatages différents de ceux du dépôt, bien que les noms correspondent et que certaines comparaisons SQL réalisées aient montré une équivalence. La comparaison du SQL des trois migrations Projets n'était pas terminée au moment de l'état des lieux. Un ancien runbook cite également une migration 20261125095431_factures_devise_stable qui n'a été retrouvée ni dans le dépôt, ni dans les historiques DEV et Production consultés.

### 5.2 Objets applicatifs manquants en Production

L'audit du schéma Production a également constaté l'absence de :

- fonction public.create_company_with_activities ;
- colonne companies.activity_codes ;
- tables app.account_access et app.company_billing_accounts.

Le code applicatif de l'onboarding appelle la fonction create_company_with_activities et le tableau de bord lit companies.activity_codes. Le parcours de création d'entreprise et les vues dépendantes ne peuvent donc pas être considérés comme compatibles avec le schéma Production observé.

### 5.3 Écarts de privilèges et contrôles d'accès

Les requêtes SQL en lecture seule du 2 décembre 2026 ont mis en évidence deux écarts supplémentaires.

**A. Tables internes en Production**

Sur Production, les ACL brutes de `public.company_invitation_tokens` et `public.quote_number_counters` accordent directement à `service_role` les privilèges `SELECT`, `INSERT`, `UPDATE` et `DELETE`. Les deux tables ont RLS activée, mais `service_role` contourne normalement la RLS ; l'accès direct doit donc être limité par les privilèges de table.

Sur DEV, les ACL brutes de ces mêmes tables ne donnent aucun de ces privilèges à `service_role`. La migration `20261201160921_harden_internal_table_service_role_access` présente dans le dépôt et appliquée sur DEV révoque ces droits, mais elle n'est pas enregistrée comme appliquée en Production. L'écart Production/DEV est confirmé.

**B. Privilèges trop larges sur les tables Projets en DEV**

Les tables `public.projects`, `public.project_tasks` et `public.project_budgets` ont RLS activée, mais l'ACL effective du rôle `authenticated` comprend également `DELETE`, `TRUNCATE`, `REFERENCES`, `TRIGGER` et `MAINTAIN`, en plus de `SELECT`, `INSERT` et `UPDATE`.

La migration `20261127170718_projects_core.sql` révoque les privilèges de `PUBLIC`, `anon` et `service_role`, puis accorde `SELECT`, `INSERT` et `UPDATE` à `authenticated`. Elle ne révoque toutefois pas d'abord les droits par défaut déjà attribués à `authenticated`. Or l'ACL par défaut du rôle créateur `postgres`, dans le schéma `public`, attribue tous les privilèges de table à `anon`, `authenticated` et `service_role` dans les deux projets hébergés inspectés.

Cette omission explique les droits supplémentaires observés sur les trois tables Projets de DEV. Les tables `project_start_delay_events` et `project_force_majeure_events`, créées par la migration BTP ultérieure, ont en revanche des ACL plus étroites : `authenticated` ne dispose que de `SELECT` et `INSERT`, conformément aux révocations et attributions explicites de cette migration.

**Impact de sécurité :** la RLS contrôle les opérations ordinaires de lecture et de modification ligne par ligne, mais PostgreSQL précise que les opérations globales telles que `TRUNCATE` et `REFERENCES` ne sont pas soumises aux politiques RLS ([documentation PostgreSQL — Row Security Policies](https://www.postgresql.org/docs/17/ddl-rowsecurity.html)). Le privilège `TRUNCATE` effectif sur ces tables est donc un écart important de moindre privilège. Le contrôle n'a exécuté aucune opération de suppression ou de troncature. Il n'établit pas qu'un utilisateur peut envoyer directement une commande SQL arbitraire via l'API REST ; il établit que le rôle PostgreSQL possède ce privilège, qui pourrait devenir exploitable par un chemin d'accès SQL ou une fonction exécutée avec les droits de l'appelant.

**C. Portée des privilèges par défaut**

Dans Production comme dans DEV, les privilèges par défaut du rôle `postgres` pour les nouvelles tables du schéma `public` accordent des droits étendus à `anon`, `authenticated` et `service_role`. Ces droits par défaut ne signifient pas que toutes les tables existantes sont exposées de la même manière : l'inventaire consulté montre que de nombreuses migrations révoquent ensuite les privilèges non nécessaires, et aucune des tables inventoriées n'accorde de lecture directe à `anon`.

Cette configuration constitue néanmoins un risque récurrent pour toute nouvelle migration qui oublierait ses révocations explicites. Une modification globale des privilèges par défaut aurait un rayon d'impact important et ne doit pas être appliquée sans inventaire complet des tables, vues, séquences, fonctions, propriétaires et usages applicatifs.

**D. Vérifications DEV complémentaires**

Les contrôles en lecture seule ont également confirmé :
- la présence des cinq tables Projets/BTP attendues et des colonnes de progression pondérée et de cycle de vie BTP ;
- la présence des contraintes et déclencheurs observés pour la progression pondérée, l'affectation des tâches et le cycle de vie BTP ;
- la politique active `project_tasks_select` correspond à la version corrigée `20261201173038_fix_project_tasks_select_policy.sql` du dépôt ;
- les fonctions auxiliaires sensibles observées utilisent un `search_path` vide ; les fonctions de déclencheur ne sont pas directement exécutables par les rôles API inspectés, tandis que `app.project_activity_enabled` et `public.get_company_access_status` sont exécutables par `authenticated` seulement.

Les historiques de migrations ne conservent pas le texte SQL complet ; ces contrôles établissent la présence et la définition des objets observés dans DEV, pas une égalité octet pour octet de chaque migration.

### 5.4 Plan de traitement — sans exécution implicite

Avant toute correction, il faut :

1. refaire l'inventaire des migrations sur le dépôt, DEV et Production ;
2. comparer le contenu SQL complet des migrations, y compris les trois migrations Projets non comparées ;
3. comprendre la migration supplémentaire présente en DEV et examiner ses privilèges effectifs, y compris les droits hérités de PUBLIC ;
4. vérifier l'existence, la définition, les privilèges, les dépendances et les politiques des objets concernés ;
5. confirmer la bonne séparation des environnements et la sauvegarde restaurable ;
6. établir un plan de correction et de retour arrière, puis le tester hors Production ;
7. demander une autorisation explicite et spécifique avant toute opération sur Production.

Une commande de réparation de l'historique des migrations ne remplace pas l'exécution du SQL et ne constitue pas un rollback. Aucun db push, migration repair, reset ou SQL direct ne doit être lancé en Production sur la seule base d'une différence de numéros.

**État d'autorisation :** l'audit Production est autorisé en lecture seule. Les écritures Supabase, migrations, changements de configuration et déploiements Production nécessitent chacun une autorisation distincte. Cette feuille de route n'accorde aucune permission d'exécution.

---

## 6. Phases de réalisation révisées

### Phase 0 — Cadrage commercial et contractuel

- Adopter la stratégie V1 généraliste A/B/C comme référence de planification.
- Formaliser la dérogation à l'avenant n°2 v0.3 pour le BPU et l'éditeur intermédiaire.
- Formaliser la reclassification de la paie en catégorie C.
- Définir les profils de clients, les offres, les prix, les limites et le support de lancement.
- Confirmer le parcours d'essai gratuit de 14 jours et le processus initial de vérification manuelle des paiements.
- Identifier les obligations fiscales par régime applicable au Burkina Faso et obtenir les validations professionnelles nécessaires.
- Transformer les exigences en backlog avec responsable, dépendances et critères d'acceptation.

**Livrables :** décisions approuvées, périmètre contractuel réconcilié, offres de lancement, backlog V1 et matrice des risques.

### Phase 1 — Fiabilisation du socle et compatibilité des environnements

La clôture technique de Phase 1 du 9 novembre 2026 reste un jalon historique. Les constats du 2 décembre imposent toutefois un chantier de fiabilisation avant de considérer le socle comme prêt pour la nouvelle V1.

- Réconcilier le schéma du dépôt et les bases hébergées, sans opération de Production non autorisée.
- Corriger et retester le parcours de création d'entreprise dans un environnement isolé.
- Vérifier la cohérence des appels RPC, colonnes, tables, politiques RLS et privilèges.
- Examiner les fonctions SECURITY DEFINER, leur search_path, leurs références qualifiées, les droits EXECUTE et les contrôles d'autorisation internes.
- Vérifier la gestion des sessions, invitations, membres et révocations.
- Tester l'isolation interentreprises par rôle et par action.
- Confirmer que les environnements Preview et DEV utilisent des ressources et secrets distincts de Production.
- Formaliser les sauvegardes, la restauration, les objectifs RPO/RTO et les procédures d'incident.

**Critères de sortie :** création d'entreprise vérifiée hors Production ; schéma et migrations documentés ; privilèges effectifs et RLS testés ; restauration vérifiée ; aucun accès croisé ; environnement Preview isolé ; preuves conservées.

### Phase 2 — Construction du noyau commercial V1 (catégorie A)

#### 2.1 Clients, fournisseurs et ventes

- Stabiliser les fiches clients et fournisseurs.
- Finaliser le parcours devis : lignes, statuts, transmission, réponse, annulation motivée et historique.
- Préserver la distinction entre numéro interne de devis et numéro légal de facture.
- Tester les permissions et l'isolation de toutes les actions.

#### 2.2 Facturation et règles fiscales

- Définir les profils et régimes fiscaux réellement pris en charge.
- Vérifier les mentions, la numérotation, les taxes, les arrondis, les snapshots et les obligations d'archivage.
- Construire le flux de facture définitive uniquement pour les régimes validés.
- Garder les brouillons et les fonctions non validées clairement distincts des documents émis.
- Ne revendiquer aucune certification SECeF/FEC sans intégration et validation appropriées.

#### 2.3 Règlements et créances

- Enregistrer les paiements complets et partiels.
- Calculer les soldes dus et les états de règlement côté serveur.
- Journaliser les corrections et les annulations.
- Tester les paiements multiples, les montants limites et les cas d'erreur.

#### 2.4 Dépenses

- Permettre la saisie des dépenses courantes.
- Définir les catégories et les statuts.
- Conserver les justificatifs avec accès privé et contrôles appropriés.
- Garantir que les dépenses ne sont comptabilisées qu'une fois dans les indicateurs.

#### 2.5 Tableau de bord financier

Afficher distinctement, selon des définitions documentées :
- total des factures émises ;
- total des paiements reçus ;
- créances et soldes à recevoir ;
- dépenses enregistrées et dépenses payées ;
- solde ou situation de trésorerie si les données nécessaires existent.

Les transferts internes ne doivent pas être traités comme des recettes ou dépenses. Les montants de devis et de brouillons ne doivent pas être confondus avec le chiffre d'affaires facturé.

#### 2.6 BPU simple et collage de lignes

- Construire le BPU simple par entreprise.
- Ajouter la sélection des éléments BPU dans les documents.
- Permettre le collage de plusieurs lignes avec aperçu et validation.
- Vérifier les calculs et les limites côté serveur.
- Reporter l'import CSV/XLSX et les fonctions avancées après lancement.
- Obtenir la dérogation écrite à l'avenant v0.3 avant de considérer le périmètre contractuel comme satisfait.

**Critère de sortie Phase 2 :** parcours client-devis-facture-paiement et dépense-tableau de bord testés de bout en bout sur un environnement non productif ; montants rapprochés de cas de référence ; permissions et isolation vérifiées ; critères fiscaux validés pour les régimes activés ; BPU et collage conformes au périmètre écrit approuvé.

### Phase 3 — Préparation du lancement commercial

- Finaliser le parcours d'inscription et d'onboarding généraliste.
- Mettre en œuvre l'essai de 14 jours avec dates et transitions appliquées côté serveur.
- Présenter clairement les formules, prix, limites et conditions.
- Mettre en place un paiement initial vérifiable et une activation manuelle tracée.
- Documenter renouvellement, expiration, suspension, réactivation et assistance.
- Préparer les guides, FAQ, messages d'erreur et procédures de support.
- Vérifier les performances, la disponibilité, les journaux, les alertes et le plan d'incident.
- Réaliser un pilote contrôlé avant ouverture commerciale plus large.

**Critères de sortie :** essais complets de l'inscription à l'activation ; aucune activation sur paiement non vérifié ; événements d'abonnement traçables ; assistance prête ; sauvegardes et restauration éprouvées ; anomalies bloquantes corrigées ou explicitement acceptées.

### Phase 4 — Stabilisation post-lancement

- Corriger les problèmes observés chez les premiers clients.
- Améliorer l'onboarding et les parcours les plus utilisés.
- Mesurer l'adoption, l'activation, la rétention et les demandes de support.
- Prioriser les fonctionnalités B selon la fréquence des demandes, l'impact métier et le coût.
- Maintenir une cadence de correctifs et de mises à jour de sécurité.

### Phase 5 — Extensions catégorie B

Lots à planifier au cas par cas : trésorerie avancée, budgets approfondis, stocks, achats, CRM, projets, approbations, rapports, automatisations et intégrations de paiement. Chaque lot doit avoir une justification client, un coût estimé, des critères d'acceptation et un financement réaliste.

### Phase 6 — Vision catégorie C

Paie/RH complète, comptabilité complète, rapprochement bancaire, API publique, multi-sites avancé, IA/BI, application native et mode hors ligne. Leur démarrage dépend d'une décision produit et financière distincte et, lorsque nécessaire, d'une validation réglementaire.

---

## 7. Conditions de lancement — checklist de sortie

Le lancement commercial ne doit pas être déclaré sur la seule base d'un build réussi ou d'un déploiement READY.

### Produit et données

- [ ] Création d'entreprise et gestion des membres testées sur un schéma compatible.
- [ ] Clients, fournisseurs et devis utilisables sur les parcours V1.
- [ ] Factures définitives désactivées tant que le régime fiscal correspondant n'est pas validé.
- [ ] Règlements complets et partiels testés.
- [ ] Dépenses courantes testées.
- [ ] Tableau de bord rapproché des opérations sources.
- [ ] BPU simple et collage de lignes validés selon la dérogation écrite approuvée.

### Sécurité et exploitation

- [ ] Isolation interentreprises validée par tests.
- [ ] Rôles et permissions testés sur les actions serveur et les données.
- [ ] Politiques RLS, privilèges et fonctions sensibles examinés.
- [ ] Secrets et ressources Preview séparés de Production.
- [ ] Sauvegarde restaurée avec succès dans un environnement isolé.
- [ ] Journaux, alertes, support et procédure d'incident disponibles.
- [ ] Vulnérabilités bloquantes traitées ou explicitement arbitrées.

### Commercial

- [ ] Essai de 14 jours testé de bout en bout.
- [ ] Prix, offres, conditions et limites publiés et compris.
- [ ] Paiement vérifié avant activation.
- [ ] Activation, expiration, suspension et réactivation tracées.
- [ ] Guides et assistance prêts.

### Gouvernance et conformité

- [ ] Dérogations et avenants requis formellement approuvés.
- [ ] Régimes fiscaux réellement pris en charge identifiés.
- [ ] Aucune certification ou obligation présentée comme satisfaite sans preuve.
- [ ] Risques résiduels consignés et acceptés par le décideur compétent.
- [ ] Autorisation spécifique obtenue pour la mise en production.

---

## 8. Règles de livraison et de gouvernance

- Toute exigence doit être reliée à un ticket, une décision et un critère d'acceptation.
- Une fonctionnalité doit être relue, testée, documentée et contrôlée en matière de permissions avant d'être déclarée terminée.
- Les tests doivent couvrir les cas nominaux, les erreurs, les limites et l'isolation interentreprises.
- Toute évolution de schéma doit être testée sur une base neuve et sur un environnement non productif représentatif.
- Les migrations doivent être comparées par contenu SQL et dépendances, pas seulement par horodatage.
- Les opérations de Production, les migrations, les réparations d'historique, les changements de configuration et les déploiements exigent des autorisations distinctes.
- Une branche reliée à un déploiement Preview doit utiliser des ressources séparées de Production.
- Les données réelles de clients ou de paie ne doivent pas être utilisées dans les tests ou démonstrations.
- Les règles fiscales, sociales et comptables doivent être sourcées, versionnées et validées avant activation.
- Les statuts « codé », « testé », « déployé », « activé » et « disponible » doivent rester distincts.
- Les décisions, anomalies et risques résiduels doivent être maintenus dans un registre.

## 9. Documents de référence

- [README — orientation générale et stratégie V1](../README.md)
- [Cahier des charges initial](CAHIER_DES_CHARGES.pdf)
- [Avenant n°1 — Internationalisation et architecture multi-pays](CAHIER_DES_CHARGES_AVENANT_INTERNATIONAL_V0.2.md)
- [Avenant n°2 — Éditeur tabulaire et BPU](CAHIER_DES_CHARGES_AVENANT_COMMERCIAL_V0.3.md)
- [Architecture](ARCHITECTURE.md)
- [Spécification fonctionnelle — Devis et factures](SPECIFICATION_FONCTIONNELLE_DEVIS_FACTURES.md)
- [Conformité fiscale — Facturation au Burkina Faso](CONFORMITE_FISCALE_BURKINA_FACTURATION.md)
- [Matrice fiscale de référence — Burkina Faso 2026](MATRICE_FISCALE_BURKINA_2026.md)
- [Procès-verbal de clôture Phase 1 — 9 novembre 2026](PHASE1_CLOTURE_2026-11-09.md)
- [Norme frontend, sécurité et confidentialité](FRONTEND_SECURITY_STANDARD.md)
- [Sécurité et confidentialité](../SECURITY.md)

Les documents contractuels et historiques restent conservés. Toute divergence avec la stratégie du 2 décembre doit être résolue par une décision écrite approuvée, et non par une modification implicite de leur interprétation.
