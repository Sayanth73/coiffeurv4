# 📋 Plan de Restructuration des Routes

> **Date :** 26 Janvier 2026  
> **Statut :** PLANIFICATION (non implémenté)  
> **Objectif :** Simplifier l'expérience utilisateur en regroupant tout sous le namespace du salon

---

## 🎯 Objectif

Passer de :
```
monsalonpro.ch/mrsevran          → Page client
monsalonpro.ch/app               → Dashboard (confusion possible)
```

À :
```
monsalonpro.ch/mrsevran          → Page client
monsalonpro.ch/mrsevran/login    → Connexion barbier
monsalonpro.ch/mrsevran/dashboard → Dashboard barbier
```

---

## 📁 Structure Actuelle des Routes

```
src/app/
├── [domain]/              # ✅ Page client (reste pareil)
│   └── page.tsx
├── app/                   # ❌ À supprimer/déplacer
│   ├── (dashboard)/       # Dashboard actuel
│   │   ├── page.tsx       # Agenda
│   │   ├── finances/
│   │   ├── services/
│   │   ├── products/
│   │   ├── clients/
│   │   └── settings/
│   ├── auth/              # Login/Logout
│   │   └── actions.ts
│   └── login/
│       └── page.tsx
└── site/                  # Landing page générale
```

---

## 📁 Nouvelle Structure Proposée

```
src/app/
├── [tenant]/                        # Tout sous le namespace du salon
│   ├── page.tsx                     # Page client (réservation publique)
│   ├── login/                       # 🆕 Login pour ce salon
│   │   └── page.tsx
│   └── dashboard/                   # 🆕 Dashboard pour ce salon
│       ├── layout.tsx               # Layout avec Sidebar
│       ├── page.tsx                 # Agenda
│       ├── finances/
│       │   └── page.tsx
│       ├── services/
│       │   └── page.tsx
│       ├── products/
│       │   └── page.tsx
│       ├── clients/
│       │   └── page.tsx
│       └── settings/
│           └── page.tsx
└── site/                            # Landing page (monsalonpro.ch/)
    └── page.tsx
```

---

## 📝 Fichiers à Modifier

### 1. Renommer les dossiers de routes

| Avant | Après |
|-------|-------|
| `src/app/[domain]/page.tsx` | `src/app/[tenant]/page.tsx` |
| `src/app/app/(dashboard)/` | `src/app/[tenant]/dashboard/` |
| `src/app/app/login/` | `src/app/[tenant]/login/` |
| `src/app/app/auth/` | `src/app/[tenant]/auth/` |

### 2. Modifier le Middleware (`src/middleware.ts`)

**Avant :**
```typescript
// Redirige /app vers login si pas auth
if (pathname.startsWith('/app') && !isAuthenticated) {
  return redirect('/app/login');
}
```

**Après :**
```typescript
// Extraire le tenant du path
const match = pathname.match(/^\/([^\/]+)/);
const tenant = match?.[1];

// Protéger les routes /[tenant]/dashboard
if (pathname.includes('/dashboard') && !isAuthenticated) {
  return redirect(`/${tenant}/login`);
}
```

### 3. Modifier les Liens dans la Sidebar

**Avant :**
```typescript
{ name: "Mon Agenda", href: "/", icon: Calendar },
{ name: "Finances", href: "/finances", icon: TrendingUp },
```

**Après :**
```typescript
// Les liens doivent inclure le tenant dynamiquement
{ name: "Mon Agenda", href: `/${tenant}/dashboard`, icon: Calendar },
{ name: "Finances", href: `/${tenant}/dashboard/finances`, icon: TrendingUp },
```

### 4. Modifier les Redirections après Login

**Avant :**
```typescript
return redirect('/');  // Va à /app (agenda)
```

**Après :**
```typescript
// Récupérer le tenant de l'utilisateur
const tenant = await getTenantSlugForUser(userId);
return redirect(`/${tenant}/dashboard`);
```

### 5. Modifier la Page Login

- Récupérer le tenant depuis l'URL (`params.tenant`)
- Après login, rediriger vers `/${tenant}/dashboard`

---

## 🔐 Sécurité

Le middleware doit :
1. Vérifier que l'utilisateur connecté appartient bien au tenant dans l'URL
2. Sinon, afficher une erreur "Non autorisé"

```typescript
// Exemple de vérification
const userTenantSlug = await getUserTenantSlug(userId);
const urlTenant = pathname.split('/')[1];

if (userTenantSlug !== urlTenant) {
  return new Response('Non autorisé', { status: 403 });
}
```

---

## ✅ Avantages de cette Structure

| Avantage | Description |
|----------|-------------|
| **Clarté** | Le barbier sait toujours sur quel salon il travaille |
| **URLs mémorables** | `monsalonpro.ch/mrsevran/dashboard` facile à retenir |
| **Multi-salon** | Un barbier avec 2 salons peut facilement switcher |
| **SEO** | Chaque salon a son propre namespace |
| **Pas de sous-domaines** | Pas besoin de config DNS wildcard |

---

## ⚠️ Points d'Attention

1. **Modifier TOUS les `redirect()`** dans le code pour inclure le tenant
2. **Mettre à jour les cookies** si nécessaire (scope du cookie)
3. **Tester les edge cases** : que se passe-t-il si l'utilisateur va sur `/autretenant/dashboard` ?
4. **Mettre à jour la documentation**

---

## 📊 Estimation de Travail

| Tâche | Temps estimé |
|-------|--------------|
| Réorganisation des dossiers | 15 min |
| Modification du middleware | 30 min |
| Modification de la Sidebar | 15 min |
| Modification des redirections (actions.ts) | 20 min |
| Tests et debug | 30 min |
| **Total** | **~2 heures** |

---

## 🚀 Ordre d'Exécution Recommandé

1. [ ] Créer la nouvelle structure de dossiers
2. [ ] Migrer les pages une par une (dashboard, finances, etc.)
3. [ ] Modifier le middleware
4. [ ] Modifier la Sidebar
5. [ ] Modifier les actions de login/logout
6. [ ] Tester en local
7. [ ] Déployer

---

> **Ce plan est prêt à être exécuté.** Quand tu veux lancer l'implémentation, dis "Go" !
