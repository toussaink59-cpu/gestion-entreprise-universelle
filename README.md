# PolyGest — gestion d’entreprise pour les TPE et PME

> **Positionnement :** une plateforme de gestion généraliste, accessible aux petites et moyennes entreprises de différents secteurs, avec un socle commun et des fonctions spécialisées ajoutées progressivement.

**Marché de lancement :** Burkina Faso. **Langues de l’interface :** français et anglais. **Date de cadrage :** 2 décembre 2026.

PolyGest vise à aider une entreprise à organiser ses clients, ses ventes, sa facturation, ses dépenses et le suivi de ses résultats dans un espace sécurisé. Le produit est conçu pour pouvoir évoluer vers plusieurs pays et régimes, mais chaque adaptation réglementaire doit être vérifiée avant d’être activée.

---

## 1. Évolution de la stratégie produit

La stratégie a évolué le **2 décembre 2026**.

L’orientation précédente consistait à construire un périmètre fonctionnel très large avant le lancement commercial. La nouvelle orientation consiste à :

1. livrer une **V1 généraliste, cohérente et réellement exploitable** par des TPE/PME ;
2. ouvrir les abonnements après validation des fonctions essentielles, de la sécurité et des obligations applicables ;
3. financer les modules plus avancés avec les retours et les revenus des premiers clients ;
4. préserver l’architecture et les modules existants sans imposer leur achèvement avant le lancement.

Ce changement est une **réduction et une réorganisation du périmètre de lancement**, pas un abandon de la vision à long terme. Les modules reportés doivent rester documentés et, lorsque nécessaire, être masqués ou désactivés proprement. Ils ne doivent pas être supprimés arbitrairement.

### Public visé

PolyGest s’adresse notamment aux commerces, prestataires de services, petites entreprises de production, bureaux d’études, entreprises du BTP et autres TPE/PME. Le produit ne doit pas supposer qu’une entreprise exerce une seule activité ou appartient à un secteur unique.

Le noyau fonctionnel doit rester commun. Les particularités d’un secteur seront apportées par des options ou des modules spécialisés, sans rendre le parcours généraliste dépendant d’un métier particulier.

## 2. Périmètre cible de la V1 commerciale

Les catégories ci-dessous décrivent le **périmètre cible**, et non une déclaration que toutes les fonctions sont déjà développées ou disponibles en Production.

### A — Indispensable au lancement

| Domaine | Résultat attendu pour la V1 |
|---|---|
| Comptes et entreprises | Inscription, connexion, plusieurs entreprises par compte et gestion des membres |
| Sécurité des accès | Rôles et permissions appliqués côté serveur et en base ; isolation stricte des données entre entreprises |
| Clients et fournisseurs | Répertoires simples, recherche, consultation et archivage |
| Ventes | Création et suivi des devis, états clairs et historique des actions |
| Facturation | Factures définitives uniquement après validation des règles fiscales applicables à l’entreprise ; conservation des brouillons et des statuts |
| Règlements | Enregistrement des paiements complets ou partiels, suivi des montants encaissés et des soldes dus |
| Dépenses | Saisie des dépenses courantes, catégories et suivi de leur état |
| Tableau de bord | Indicateurs distincts : montants facturés, montants encaissés, dépenses, créances et soldes à recevoir |
| Démarrage client | Parcours d’accueil simple et essai gratuit de 14 jours, sous réserve de sa mise en œuvre et de sa validation technique |
| Abonnement | Souscription et paiement avec un parcours initial simple ; vérification humaine de la preuve de paiement et activation tracée de l’abonnement |
| Exploitation | Sauvegardes et restauration vérifiables, journalisation, gestion des erreurs, surveillance et procédure de support |

La V1 doit privilégier la fiabilité des parcours courants plutôt que le nombre d’écrans ou de modules. Une fonction ne doit être présentée comme disponible que lorsque son parcours, ses permissions, ses tests et son état de déploiement ont été vérifiés.

### B — Après le lancement, selon les besoins clients

Ces capacités seront priorisées à partir des retours d’usage et des revenus :

- trésorerie plus complète, caisses multiples, comptes et transferts ;
- budgets et suivi de rentabilité plus détaillés ;
- stocks avancés, inventaires et mouvements ;
- achats et suivi des fournisseurs plus avancés ;
- CRM et suivi commercial approfondi ;
- projets, tâches, temps et coûts ;
- processus d’approbation et délégations avancés ;
- rapports personnalisés et automatisations ;
- paiements récurrents et automatisation des abonnements ;
- intégrations Mobile Money ou bancaires après vérification des prestataires, contrats, API et obligations.

### C — Vision à long terme

Ces domaines ne sont pas des conditions de lancement de la V1 :

- gestion complète des ressources humaines et paie ;
- comptabilité complète et rapprochement bancaire ;
- API publique et écosystème d’intégrations avancées ;
- gestion multi-sites avancée ;
- intelligence artificielle, analyses avancées et BI ;
- application mobile native et fonctionnement hors ligne ;
- automatisations et workflows complexes.

Leur mise en œuvre dépendra de la demande, de la capacité financière, des risques et des validations réglementaires nécessaires.

## 3. Éditeur de documents et BPU : périmètre retenu

Pour limiter le coût et la durée de réalisation avant lancement, le périmètre intermédiaire retenu est le suivant :

- un **BPU simple** permettant d’enregistrer et de réutiliser des articles ou prestations, avec désignation, unité et prix ;
- la possibilité de **coller plusieurs lignes** depuis un tableur ou un texte structuré ;
- une vérification des lignes et des totaux avant enregistrement ;
- le recalcul et la validation définitifs côté serveur ;
- la conservation des valeurs historiques des documents déjà créés.

L’import de fichiers CSV/XLSX, les fonctions avancées de tableur et les automatisations d’import sont reportés après le lancement.

**Point contractuel à traiter :** l’avenant n°2 v0.3 actuellement présent dans le dépôt décrit un éditeur tabulaire et un BPU plus complets comme conditions préalables à la mise en service. Le choix du périmètre intermédiaire ne modifie pas, à lui seul, cet engagement documentaire. Une dérogation ou un avenant écrit, daté et approuvé par le propriétaire doit donc être formalisé avant de considérer l’exigence initiale comme remplacée. Tant que ce document n’existe pas, la divergence doit rester explicitement signalée.

## 4. Fiscalité et périmètre géographique

L’objectif est de servir des PME relevant de différents régimes, et non de limiter le produit à un régime fiscal unique.

Cela ne signifie pas qu’une même configuration de facture convient à toutes les entreprises. Avant d’autoriser l’émission d’une facture définitive, il faut identifier et vérifier, pour le pays et le régime concernés :

- les mentions obligatoires ;
- les règles de numérotation et de conservation ;
- les taxes, taux, exonérations et arrondis applicables ;
- les obligations de transmission, d’archivage ou de certification ;
- les règles propres au type d’activité, lorsqu’elles existent.

Le Burkina Faso constitue le premier marché de référence. Les règles doivent être vérifiées auprès de sources officielles et de professionnels compétents. Les adaptations aux autres pays seront traitées séparément.

**Aucune certification SECeF, FEC ou conformité fiscale officielle ne doit être revendiquée sans preuve d’une intégration et d’une validation correspondant exactement à l’obligation concernée.** Un devis, un brouillon de facture ou une numérotation interne ne constitue pas une facture fiscale certifiée.

## 5. État fonctionnel : livré, partiel ou à construire

Ce tableau sépare l’existence de code de la disponibilité réelle d’un parcours pour un client.

| Domaine | État de référence connu au 2 décembre 2026 |
|---|---|
| Authentification et base multi-entreprises | Socle applicatif déjà présent ; la compatibilité du schéma Production comporte toutefois un blocage documenté ci-dessous |
| Membres, rôles et invitations | Fonctions présentes dans le dépôt ; les droits et l’isolation doivent continuer à être vérifiés sur chaque parcours |
| Clients et fournisseurs | Premier module présent, avec archivage |
| Devis | Flux de brouillon, transmission, réponse et annulation motivée présent dans le code ; le numéro interne n’est pas un numéro fiscal |
| Factures | **Brouillons uniquement** dans le périmètre fonctionnel actuellement documenté ; pas d’émission légale ni de règlement complet réputé livré |
| Dépenses | Capacités encore limitées aux brouillons ; le parcours détaillé multi-lignes reste à réaliser et valider |
| Règlements et créances | À construire ou compléter avant de satisfaire le périmètre V1 |
| Tableau de bord financier V1 | À compléter avec des indicateurs rapprochés des opérations réellement enregistrées |
| Essai de 14 jours et abonnements | Cible commerciale ; ne pas considérer le parcours comme opérationnel tant que l’implémentation, les contrôles serveur et les essais ne sont pas validés |
| BPU simple et collage multi-lignes | Périmètre de réalisation retenu ; ne pas le confondre avec une fonction déjà livrée |
| Modules B et C | Reportés selon la stratégie de lancement |

Un statut « présent dans le dépôt » ne signifie pas automatiquement « testé », « déployé », « activé », « compatible avec le schéma Production » ou « utilisable par un client ». Ces statuts doivent être suivis séparément.

## 6. Alerte importante — écart de schéma entre le dépôt et Supabase Production

Un audit en **lecture seule** réalisé le 2 décembre 2026 a relevé un écart important entre l’état du dépôt et les historiques de migrations des projets Supabase. Il ne s’agissait pas d’une opération de correction : aucune migration, modification de schéma ou écriture en Production n’a été autorisée ni effectuée dans le cadre de cet audit.

Constats enregistrés à cette date :

- le dépôt sur la branche principale contenait 29 fichiers de migration ;
- l’historique de Supabase Production présentait 22 migrations ;
- sept migrations présentes dans le dépôt n’étaient pas enregistrées comme appliquées en Production :
  - 20261127110954 — company activity codes ;
  - 20261127170718 — projects core ;
  - 20261130124310 — projects weighted progress ;
  - 20261130163316 — projects BTP contract lifecycle ;
  - 20261201114058 — account trial access control ;
  - 20261201160921 — harden internal table service role access ;
  - 20261201173038 — fix project tasks select policy.
- DEV présentait 30 migrations, dont une migration supplémentaire absente du dépôt : 20261201195455_revoke_service_role_company_access_status ;
- trois versions de migrations dans l’historique DEV utilisaient des horodatages différents de ceux des fichiers du dépôt, même lorsque les noms et le SQL comparés étaient équivalents ;
- le SQL de certaines migrations de projets n’était pas encore comparé intégralement entre DEV et le dépôt lors de cet état des lieux.

L’audit a également constaté que le schéma Production ne contenait pas la fonction public.create_company_with_activities ni la colonne companies.activity_codes, alors que le code de l’application les référence dans le parcours de création d’entreprise et le tableau de bord. Les objets app.account_access et app.company_billing_accounts étaient également absents du schéma inspecté.

**Conséquence :** le parcours applicatif qui dépend de ces objets ne peut pas être considéré comme compatible avec le schéma Production relevé. Ce point doit être traité comme un blocage de mise en service, et non contourné par une activation de fonctionnalité.

Avant toute opération future sur une base hébergée, il faudra refaire un relevé des migrations et des objets réels, comparer les fichiers SQL complets, vérifier les privilèges effectifs (y compris les droits hérités de PUBLIC), confirmer le projet cible, contrôler une sauvegarde restaurable, préparer un plan de retour arrière et obtenir une autorisation spécifique.

Les migrations ne doivent jamais être appliquées, réparées ou réinitialisées sur Production par simple déduction à partir des numéros de version. Une commande de réparation de l’historique ne remplace pas l’exécution ni la validation du SQL.

## 7. Architecture et principes techniques

Le socle technique du projet repose notamment sur :

- Next.js, React et TypeScript pour l’application web ;
- Supabase et PostgreSQL pour les données et l’authentification ;
- des politiques d’accès en base (RLS) et des contrôles d’autorisation côté serveur ;
- une interface responsive et une internationalisation français/anglais ;
- des tests automatisés, une intégration continue et des migrations versionnées.

Principes non négociables :

1. **Isolation des entreprises :** chaque lecture et écriture doit être limitée à l’entreprise autorisée, côté serveur et en base.
2. **Moindre privilège :** les rôles et permissions sont vérifiés sur les actions serveur, pas seulement par masquage d’éléments d’interface.
3. **Traçabilité :** les actions financières et les changements sensibles sont journalisés ; les corrections ne doivent pas effacer l’historique.
4. **Données financières fiables :** les totaux sont recalculés et validés côté serveur ; les transferts internes ne doivent pas être comptés comme des recettes ou dépenses.
5. **Confidentialité :** secrets côté serveur, stockage privé, accès temporaires et absence de données réelles dans les tests.
6. **Internationalisation :** langue, pays légal, devise, fuseau horaire et régime fiscal sont des paramètres indépendants.
7. **Activation maîtrisée :** une fonctionnalité peut rester désactivée tant que ses dépendances, son schéma, ses tests et son autorisation de mise en service ne sont pas prêts.

## 8. Environnements, sécurité et livraison

Les environnements de développement, de prévisualisation et de Production doivent être isolés.

- Une Preview ne doit jamais utiliser les secrets ni les données de Supabase Production.
- Les variables d’environnement doivent être limitées à l’environnement et, lorsque nécessaire, à la branche concernés.
- Les changements de schéma doivent d’abord être testés sur un environnement non productif représentatif.
- Une migration, une modification de configuration et un déploiement sont des opérations distinctes qui exigent chacune les contrôles et autorisations correspondants.
- La branche principale est reliée au processus de livraison Production ; toute fusion susceptible de déclencher ce processus doit être traitée comme une opération de Production.
- Les branches de documentation ou de fonctionnalité peuvent déclencher un déploiement Preview selon la configuration Vercel ; une Preview n’est sûre que si ses ressources et ses secrets sont isolés.
- Les sauvegardes doivent être accompagnées de tests de restauration. Les sauvegardes de base de données ne garantissent pas nécessairement la sauvegarde des objets binaires du stockage.
- La CI doit contrôler au minimum le lint, le typage, le build, les tests et les dépendances.

**Aucune modification de la base Supabase Production, application de migration, modification de configuration Production ou livraison Production ne doit être effectuée sans autorisation explicite distincte.** Une validation de code ou une réussite de CI n’accorde pas cette autorisation.

Les variables de fonctionnalité peuvent aider à garder un module fermé, mais elles ne remplacent jamais les permissions serveur et les contrôles de sécurité en base.

## 9. Modèle commercial de départ

Le parcours commercial visé est volontairement simple :

1. création du compte et de l’entreprise ;
2. essai gratuit de 14 jours ;
3. présentation claire de l’offre et du prix ;
4. paiement via un moyen disponible et vérifiable ;
5. contrôle de la preuve de paiement par l’équipe ;
6. activation de l’abonnement avec date, formule et trace d’audit ;
7. renouvellement et assistance selon une procédure documentée.

L’automatisation des paiements récurrents, les intégrations bancaires et Mobile Money et la gestion avancée des abonnements ne sont pas des prérequis de la première version commerciale.

Aucun abonnement ne doit être marqué payé ou actif sur la seule base d’une déclaration non vérifiée. Les règles de période d’essai, d’expiration, de suspension et de réactivation doivent être appliquées côté serveur.

Le cadrage détaillé de l’essai, des abonnements PolyGest, des paiements métier et des achats fournisseurs, avec les décisions encore ouvertes, se trouve dans [le cahier de cadrage des abonnements, paiements et achats](docs/CAHIER_CADRAGE_ABONNEMENTS_PAIEMENTS_ACHATS.md). Ce document ne vaut ni décision commerciale ni disponibilité de ces fonctions.

## 10. Gouvernance documentaire

Ce README sert de **page d’orientation et de synthèse stratégique** à compter du 2 décembre 2026. Il ne remplace pas les spécifications détaillées, les contrats, les procédures de sécurité ni les preuves d’exécution.

Les documents existants peuvent encore contenir l’ancienne priorisation, en particulier la feuille de route et l’avenant commercial v0.3. Ils devront être réconciliés dans des changements documentaires distincts. Jusqu’à l’approbation d’un avenant ou d’une dérogation écrite, les obligations contractuelles existantes ne doivent pas être considérées comme annulées.

Une décision de périmètre doit préciser au minimum : ce qui est inclus, ce qui est reporté, les critères d’acceptation, les risques acceptés, les impacts contractuels et la personne qui l’approuve.

## 11. Documents de référence

- [Feuille de route détaillée](docs/ROADMAP.md)
- [Cahier des charges initial](docs/CAHIER_DES_CHARGES.pdf)
- [Avenant n°1 — Internationalisation et architecture multi-pays](docs/CAHIER_DES_CHARGES_AVENANT_INTERNATIONAL_V0.2.md)
- [Avenant n°2 — Éditeur tabulaire et BPU](docs/CAHIER_DES_CHARGES_AVENANT_COMMERCIAL_V0.3.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Spécification fonctionnelle — Devis et factures](docs/SPECIFICATION_FONCTIONNELLE_DEVIS_FACTURES.md)
- [Conformité fiscale — Facturation au Burkina Faso](docs/CONFORMITE_FISCALE_BURKINA_FACTURATION.md)
- [Matrice fiscale de référence — Burkina Faso 2026](docs/MATRICE_FISCALE_BURKINA_2026.md)
- [Norme frontend, sécurité et confidentialité](docs/FRONTEND_SECURITY_STANDARD.md)
- [Sécurité et confidentialité](SECURITY.md)
- [Contribution au projet](CONTRIBUTING.md)

## 12. Licence

La licence du projet reste à confirmer. Les droits de réutilisation et de redistribution doivent être clarifiés avant toute publication ou réutilisation du code à des fins commerciales.
