# Cahier de cadrage — abonnements, paiements et achats

**Version :** 0.1 — proposition de travail, non approuvée
**Date :** 4 décembre 2026
**Statut :** état des lieux du dépôt et exigences à valider avant toute implémentation
**Périmètre :** facturation du service PolyGest à ses clients, période d’essai, et statut des achats fournisseurs dans le produit.

> Ce document ne définit aucun prix, tarif, prestataire de paiement, taux fiscal, engagement contractuel ni date de lancement. Les éléments proposés ci-dessous ne sont pas des fonctionnalités disponibles. Aucune migration n’est appliquée par ce document.

## 1. Vocabulaire à garder distinct

- **Abonnement PolyGest :** somme qu’un client paierait à PolyGest pour accéder au logiciel. C’est le périmètre de paiement confirmé par le porteur du projet pour ce cadrage.
- **Paiements métier :** encaissements des clients d’une entreprise utilisatrice et paiements de ses propres fournisseurs. Ils appartiennent aux modules de règlement et de trésorerie du produit, pas au paiement de l’abonnement PolyGest.
- **Dépense brouillon :** enregistrement d’une dépense prévue ou observée. Enregistrer ce brouillon ne réalise pas de paiement et ne prouve pas qu’un achat a été commandé, livré, comptabilisé ou réglé.
- **Achat fournisseur :** futur parcours d’approvisionnement, distinct d’une fiche fournisseur et d’un brouillon de dépense.
- **Essai d’accès :** période d’accès temporaire, distincte d’un abonnement payé. La présence d’une règle technique d’accès dans le dépôt ne signifie pas qu’un essai est offert au public.

## 2. État actuel constaté

| Domaine | État dans le dépôt | Ce que l’on peut affirmer publiquement |
|---|---|---|
| Création de compte et d’entreprise | Parcours d’authentification et de création présent, avec compatibilité Production à vérifier séparément | Ne pas laisser entendre qu’une inscription implique un abonnement actif ou un essai gratuit |
| Contrôle d’accès d’essai | Une migration de développement contient une règle d’essai de 14 jours déclenchée à la création de la première entreprise, avec contrôles d’accès et tests. Le propriétaire indique que les migrations n’ont pas été appliquées en Production et que l’essai n’est pas disponible. | Ne pas annoncer l’essai gratuit comme disponible; ne pas déduire l’état du service en Production à partir du code seul |
| Paiement des abonnements PolyGest | Aucun catalogue de prix, formulaire de paiement, checkout, intégration de prestataire, webhook ni cycle d’abonnement client n’a été identifié dans l’application examinée. | Les abonnements en ligne et leur paiement ne sont pas présentés comme disponibles |
| Clients et fournisseurs | Fiches de contacts isolées par entreprise; certaines informations de délai de paiement sont conservées | On peut parler de gestion de fiches et de délais enregistrés, pas de paiement exécuté ou de recouvrement |
| Dépenses | Parcours limité à l’enregistrement de brouillons, éventuellement liés à un fournisseur. Le texte produit précise qu’il n’y a ni paiement, ni mouvement de trésorerie, ni calcul fiscal, ni écriture comptable. | Présenter cela comme un brouillon de dépense, pas comme un achat payé ou une comptabilité complète |
| Factures | Périmètre de brouillons; le module est soumis à un indicateur de fonctionnalité et à la disponibilité du schéma. Pas d’émission légale, numérotation fiscale ou règlement complet. | Ne pas annoncer une émission de factures certifiées, une conformité fiscale ou le suivi des encaissements |
| Commandes d’achat | Aucun parcours, écran ou modèle de commande fournisseur repéré | Ne pas annoncer un module d’achats, d’approvisionnement, de stock ou de paiement fournisseur |

La migration d’accès d’essai et ses tests sont des éléments de développement, non une preuve de mise en service. Le README du dépôt rappelle que l’essai de 14 jours et les abonnements ne sont pas opérationnels tant que l’implémentation, les contrôles serveur et les tests ne sont pas validés. Le même README note qu’au relevé du 2 décembre, les objets associés n’étaient pas présents dans Production. Le propriétaire confirme qu’aucune migration n’a été appliquée depuis ce relevé. [README.md](../README.md#5-état-du-projet-et-situation-production) [Migration d’accès d’essai](../supabase/migrations/20261201114058_account_trial_access_control.sql) [Tests de l’essai](../apps/web/__tests__/db/account-trial.test.ts)

## 3. Règles de communication publique

Tant qu’un parcours n’est pas effectivement déployé, configuré et validé, la vitrine doit éviter de le présenter comme disponible.

Formulations compatibles avec l’état du code, sous réserve de configuration de l’environnement cible :

- gestion de fiches clients et fournisseurs;
- enregistrement de brouillons de dépenses, sans paiement, calcul fiscal ou écriture comptable;
- préparation de brouillons de factures lorsque le module est activé, sans émission ni numérotation légale;
- indication explicite que l’essai gratuit et les abonnements en ligne ne sont pas encore disponibles.

À ne pas annoncer avant validation : paiement ou renouvellement d’abonnement, essai offert, tarif, durée de gratuité, prix, facturation automatisée, encaissement des clients, paiement des fournisseurs, commande/approvisionnement, stock, comptabilité ou conformité fiscale complète.

## 4. Exigences proposées pour l’abonnement PolyGest

Les exigences suivantes constituent une base de discussion. Elles ne choisissent pas le prestataire ni la politique commerciale.

### 4.1 Parcours cible à préciser

1. Le visiteur consulte une offre dont le contenu, le prix, la devise et les conditions sont confirmés.
2. L’entreprise ou le compte qui porte l’abonnement est identifié sans ambiguïté.
3. Si un essai est retenu, son éligibilité, son événement de démarrage, sa durée, ses limites et son expiration sont indiqués avant activation.
4. Le client choisit un mode de règlement effectivement pris en charge. Le montant et la devise sont calculés depuis une configuration serveur, jamais depuis une valeur reçue du navigateur.
5. L’application vérifie la preuve de paiement côté serveur. Une redirection de navigateur ou une simple déclaration de l’utilisateur ne suffit pas à activer un abonnement.
6. L’accès aux fonctions suit un état serveur auditable. En cas de paiement incomplet, d’échec, d’expiration ou de révocation, le produit applique la règle validée sans supprimer silencieusement les données du client.
7. Renouvellement, annulation, remboursement, contestation et assistance suivent des procédures documentées.

Le README historique évoque un paiement vérifiable et une revue humaine de la preuve pour la première offre commerciale. Cela peut être une option de démarrage, mais le porteur doit confirmer si ce flux manuel reste souhaité ou s’il faut viser un checkout hébergé et des renouvellements automatisés. [README.md](../README.md#9-modèle-commercial-de-départ)

### 4.2 Modèle technique à concevoir avant le code

- Définir si l’abonnement appartient au compte utilisateur ou à l’entreprise; le périmètre doit rester cohérent avec l’isolation multi-entreprises.
- Séparer le catalogue d’offres, les versions de prix, l’abonnement, les événements de paiement et les droits d’accès. Conserver l’historique des changements qui affectent une facture ou un accès.
- Si un prestataire est retenu, vérifier les notifications côté serveur, leurs signatures, l’idempotence, les rejouements, les événements en désordre et les échecs réseau. Ne jamais considérer le retour navigateur comme une confirmation suffisante.
- Ne jamais stocker les données de carte sensibles. Utiliser des secrets serveur limités à l’environnement et un mode de test isolé.
- Vérifier chaque opération par utilisateur, entreprise et permission côté serveur et dans les politiques RLS. Journaliser les transitions financières sans exposer de secret ni de donnée de paiement inutile.
- Définir séparément l’état du paiement et l’état du droit d’accès. Un statut technique de prestataire ne doit pas, à lui seul, écraser les règles métier PolyGest.
- Définir les transitions possibles — par exemple essai, paiement en attente, actif, paiement en retard, suspendu, annulé ou expiré — et les actions permises dans chaque état. Ces noms sont des propositions, pas un schéma déjà adopté.
- Rendre la mise en service réversible par configuration, avec un comportement sûr si le prestataire, la base ou un webhook est indisponible.

Aucune modification de structure de données n’est incluse à ce stade. Le modèle doit être revu, migré et testé en environnement isolé avant toute utilisation. Le README du dépôt interdit de considérer un déploiement de code comme une autorisation d’appliquer une migration en Production. [Principes de livraison](../README.md#8-environnements-sécurité-et-livraison)

### 4.3 Critères d’acceptation avant un pilote

- Le client voit les conditions, le prix et la devise approuvés avant tout engagement.
- Un paiement n’active les droits qu’après vérification serveur; les callbacks rejoués n’entraînent ni double paiement comptabilisé ni double activation.
- Les montants et les droits ne peuvent pas être modifiés depuis le navigateur pour obtenir un accès supérieur.
- Un utilisateur d’une entreprise ne peut pas consulter ni modifier l’abonnement ou les paiements d’une autre entreprise.
- Les transitions d’essai, expiration, paiement manquant, annulation et réactivation sont testées par états et rôles.
- La politique après expiration conserve les données, indique clairement les fonctions bloquées et offre une procédure de reprise conforme à la décision produit.
- Les essais de paiement utilisent un environnement de test isolé et des données fictives. Aucun moyen de paiement réel ni secret de Production ne figure dans les tests ou les logs.
- L’offre et le pilote sont désactivés tant que les tests de sécurité, les migrations, l’exploitation et la procédure d’assistance ne sont pas validés.

## 5. Décisions nécessaires avant de construire la facturation du service

1. **Titulaire de l’abonnement :** un compte, une entreprise ou un compte facturé pour plusieurs entreprises ? Qui peut acheter, gérer et annuler ?
2. **Marchés et devises :** Burkina Faso au lancement seulement ou autres pays dès la première version ? Quelles devises et quels moyens de paiement sont indispensables ?
3. **Essai :** l’objectif de 14 jours présent dans le README et la migration est-il toujours souhaité ? Qui y est éligible, à partir de quel événement, avec quelles limites et quel comportement à l’expiration ?
4. **Collecte :** validation manuelle d’une preuve, paiement ponctuel, checkout hébergé ou renouvellement récurrent ? Le porteur doit confirmer ce choix avant le code.
5. **Offres :** quelles fonctions et limites différencient les formules ? Aucun quota arbitraire ne sera ajouté sans décision documentée.
6. **Prix et taxes :** prix, devise, périodicité, taxes, facture/reçu et mentions obligatoires doivent être décidés et vérifiés par les personnes compétentes; aucun montant ou traitement fiscal n’est proposé ici.
7. **Cycle de vie :** renouvellement, délai de grâce, échec de paiement, suspension, annulation, remboursement, contestation et réactivation.
8. **Opérations :** responsable du support, délai de traitement d’une preuve manuelle si retenue, gestion des litiges, rapprochement et journal d’audit.
9. **Mise en service :** environnement de test, secrets, responsable d’application des migrations, contrôles préproduction, sauvegarde et autorisation distincte avant une opération Production.

Ces décisions ne sont pas nécessaires pour produire une première spécification, mais elles bloquent une implémentation de facturation fiable.

## 6. Achats fournisseurs — état et cadrage futur

### État du dépôt

Les fiches fournisseurs et les brouillons de dépenses ne forment pas un module d’achats. Aucun bon de commande ou cycle d’approvisionnement n’a été identifié. Les factures fournisseurs, la réception de livraison, les validations, les règlements et le rapprochement ne doivent pas être inférés à partir d’une dépense brouillon. La feuille de route classe les achats avancés parmi les évolutions P1. [Feuille de route Phase 2](ROADMAP.md#7-phase-5--évolutions-p1) [Formulaire de dépense](../apps/web/src/app/dashboard/depenses/expense-draft-form.tsx) [Migration des dépenses brouillons](../supabase/migrations/20261104140000_depenses_brouillons.sql)

### Périmètre à décider

Avant de créer un module, confirmer s’il doit gérer :

- demande d’achat interne, motif, budget et pièces justificatives;
- demande de devis fournisseur et comparaison d’offres;
- approbateur, seuils, délégations et trace de décision;
- bon de commande, modifications, annulation et engagement de budget;
- réception partielle ou complète et preuve de livraison;
- document/facture fournisseur et rapprochement avec commande et réception;
- transformation en dépense ou dette, échéance, paiement, paiement partiel et justificatif;
- stock ou immobilisation, uniquement si le chantier le couvre;
- devise, taxes, règles locales, droits, conservation et audit.

### Critères de séparation et sécurité

- Ne pas confondre bon de commande, réception, facture fournisseur, dépense enregistrée et paiement effectué.
- Chaque opération doit être rattachée à l’entreprise et aux permissions prévues; les règles sensibles sont vérifiées côté serveur et en base.
- Une validation ne déclenche pas automatiquement un paiement sans une décision et un mécanisme séparés.
- Les totaux et devises sont recalculés côté serveur; les événements restent traçables et ne sont pas supprimés pour masquer une correction.
- Aucune règle fiscale ou d’assujettissement n’est activée sans source et validation professionnelle adaptées au pays et à la date.
- Le module reste désactivé tant que les migrations, les tests RLS/isolation, les parcours d’erreur et les contrôles de restauration ne sont pas vérifiés sur une base non productive.

## 7. Ordre de travail proposé

1. Valider les décisions de la section 5 pour les abonnements; décider si le cadrage d’achats de la section 6 doit devenir une tranche distincte.
2. Réconcilier ce document avec le README, la feuille de route, le cahier des charges et les exigences contractuelles avant d’en faire une politique produit officielle.
3. Définir les états, les droits d’accès, le modèle de données et les critères de test sans dépendre d’un prestataire particulier.
4. Faire examiner le parcours commercial, les prix, les conditions et les obligations par les responsables compétents.
5. Après choix du prestataire et des règles : développer sur une branche dédiée, ajouter des migrations réversibles, RLS, tests et une recette en environnement isolé.
6. Ne pas appliquer de migration ni activer un paiement ou un essai en Production sans autorisation distincte, vérification actuelle du schéma, sauvegarde/restauration et validation de la procédure d’exploitation.

## Références internes

- [README.md](../README.md) — situation actuelle, modèle commercial et règles de mise en service.
- [ROADMAP.md](ROADMAP.md) — portée de la Phase 2 et position des achats avancés.
- [Migration d’accès d’essai](../supabase/migrations/20261201114058_account_trial_access_control.sql) et [tests](../apps/web/__tests__/db/account-trial.test.ts).
- [Contrôles d’accès et habilitation des factures](../apps/web/src/lib/features.ts) et [messages localisés sur les limites des factures et dépenses](../apps/web/src/messages/fr.json).
- [Spécification devis/factures](SPECIFICATION_FONCTIONNELLE_DEVIS_FACTURES.md) et [modèle proposé](MODELE_DONNEES_DEVIS_FACTURES.md), à distinguer du code réellement livré.
