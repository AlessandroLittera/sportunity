# Matchio

**Matchio** (match + io) - Piattaforma per trovare e unirsi a partite sportive

## 🎯 Descrizione

Matchio è un'applicazione web moderna che permette agli utenti di:
- 🏃 Trovare e unirsi a partite sportive nella propria zona
- 🏆 Partecipare a tornei organizzati
- 👥 Creare squadre e gestire team
- 📍 Scoprire campi sportivi nelle vicinanze
- ⭐ Valutare altri giocatori e costruire la propria reputazione

## 🚀 Tecnologie Utilizzate

### Frontend
- **Vue 3** - Framework JavaScript progressivo
- **TypeScript** - Tipizzazione statica
- **Vuetify 3** - Framework UI Material Design
- **Pinia** - State management
- **Vue Router** - Routing
- **Leaflet** - Mappe interattive

### Backend
- **Supabase** - Backend as a Service
  - PostgreSQL database
  - Authentication
  - Real-time subscriptions
  - PostGIS per geolocalizzazione

## 📋 Prerequisiti

- Node.js (v18 o superiore)
- npm o yarn
- Account Supabase

## 🛠️ Installazione

1. **Clona il repository**
```bash
git clone <repository-url>
cd matchio-project
```

2. **Installa le dipendenze**
```bash
npm install
```

3. **Configura le variabili d'ambiente**

Crea un file `.env.local` nella root del progetto:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. **Configura il database Supabase**

Esegui gli script SQL in questo ordine:

a. **Schema iniziale** (`schema.sql` nella cartella `sportunity/`)
```sql
-- Crea tutte le tabelle, indici e relazioni
```

b. **Aggiornamenti database** (`database-updates.sql`)
```sql
-- Aggiunge colonne per profilo utente e ruoli giocatore
```

c. **Dati di esempio** (`seed-data.sql`)
```sql
-- Popola il database con dati di test
```

5. **Avvia il server di sviluppo**
```bash
npm run dev
```

L'applicazione sarà disponibile su `http://localhost:5173`

## 📁 Struttura del Progetto

```
matchio-project/
├── src/
│   ├── assets/          # Risorse statiche (CSS, immagini)
│   ├── components/      # Componenti Vue riutilizzabili
│   ├── plugins/         # Plugin Vue (Vuetify)
│   ├── router/          # Configurazione routing
│   ├── services/        # Servizi API e Supabase
│   │   ├── supabase.ts
│   │   ├── auth.service.ts
│   │   ├── games.service.ts
│   │   ├── tournaments.service.ts
│   │   ├── fields.service.ts
│   │   ├── users.service.ts
│   │   └── notifications.service.ts
│   ├── stores/          # Pinia stores (state management)
│   │   ├── auth.store.ts
│   │   ├── games.store.ts
│   │   ├── tournaments.store.ts
│   │   ├── fields.store.ts
│   │   ├── notifications.store.ts
│   │   └── sport-filter.store.ts
│   ├── types/           # TypeScript type definitions
│   │   └── models.ts
│   ├── views/           # Pagine/viste dell'applicazione
│   │   ├── Home.vue
│   │   ├── Login.vue
│   │   ├── Games.vue
│   │   ├── GameDetail.vue
│   │   ├── Tournaments.vue
│   │   ├── TournamentDetail.vue
│   │   ├── Fields.vue
│   │   ├── FieldDetail.vue
│   │   ├── Profile.vue
│   │   └── NotFound.vue
│   ├── App.vue          # Componente root
│   └── main.ts          # Entry point
├── public/              # File pubblici statici
├── database-updates.sql # Script aggiornamento DB
├── seed-data.sql        # Dati di esempio
└── package.json
```

## 🎮 Funzionalità Principali

### 1. **Gestione Utenti**
- Registrazione e login
- Profilo utente completo con:
  - Avatar personalizzabile
  - Biografia
  - Statistiche (partite giocate, rating, livello, XP)
  - Sport preferiti
  - Informazioni di contatto

### 2. **Partite**
- Visualizzazione partite disponibili
- Filtro per sport
- Dettaglio partita con:
  - Lista partecipanti con rating
  - Possibilità di unirsi/abbandonare
  - Selezione ruolo (Portiere, Difensore, Centrocampista, Attaccante)
  - Stato campo (prenotato/non prenotato)

### 3. **Tornei**
- Visualizzazione tornei in arrivo
- Dettaglio torneo con:
  - Informazioni complete (tipo, premi, quota)
  - Lista squadre iscritte
  - Membri di ogni squadra con ruoli
  - Creazione nuova squadra
  - Unirsi a squadra esistente
  - Selezione ruolo giocatore

### 4. **Campi Sportivi**
- Mappa interattiva con campi nelle vicinanze
- Dettagli campo:
  - Sport supportati
  - Servizi (bar, docce, parcheggio, cibo)
  - Tariffe orarie
  - Contatti

### 5. **Notifiche Real-time**
- Notifiche in-app
- Notifiche browser (se autorizzate)
- Aggiornamenti su:
  - Nuovi partecipanti
  - Conferme partite
  - Inizio tornei
  - Inviti

### 6. **Filtro Sport Globale**
- Selezione sport dal menu
- Filtro applicato a partite, tornei e campi
- Sport disponibili:
  - ⚽ Calcio (default)
  - 🏀 Basket
  - 🎾 Tennis
  - 🏸 Padel
  - 🏐 Pallavolo
  - 🏖️ Beach Volley

## 🗄️ Schema Database

### Tabelle Principali

#### `users`
- Informazioni utente
- Statistiche giocatore (XP, livello, rating)
- Profilo (bio, avatar, contatti)

#### `games`
- Partite sportive
- Collegamento a campi
- Stato (aperta, confermata, chiusa)

#### `game_participants`
- Partecipanti alle partite
- Ruolo giocatore

#### `tournaments`
- Tornei organizzati
- Tipo (eliminazione, girone)
- Stato (in arrivo, in corso, terminato)

#### `teams`
- Squadre nei tornei
- Capitano
- Stato completamento

#### `team_members`
- Membri delle squadre
- Ruolo giocatore

#### `fields`
- Campi sportivi
- Geolocalizzazione (PostGIS)
- Servizi disponibili

#### `notifications`
- Sistema notifiche
- Real-time con Supabase

## 🔧 Script Disponibili

```bash
# Sviluppo
npm run dev

# Build produzione
npm run build

# Preview build
npm run preview

# Test connessione Supabase
node test-supabase.js
```

## 🎨 Temi e Stile

- Design Material Design tramite Vuetify
- Tema principale: Blu (#1976D2)
- Mobile-first responsive design
- Bottom navigation per mobile
- Drawer navigation per desktop

## 🔐 Autenticazione

L'autenticazione è gestita tramite Supabase con:
- Login con nome e cognome (semplificato per demo)
- Session management
- Protected routes
- Auto-redirect per utenti non autenticati

## 📱 Responsive Design

- **Mobile**: Bottom navigation, layout ottimizzato
- **Tablet**: Layout adattivo
- **Desktop**: Sidebar navigation, layout espanso

## 🚧 Sviluppi Futuri

- [ ] Sistema di pagamento per tornei
- [ ] Chat tra giocatori
- [ ] Calendario personale partite
- [ ] Statistiche avanzate
- [ ] Sistema di ranking
- [ ] Integrazione social media
- [ ] App mobile nativa

## 📄 Licenza

Questo progetto è proprietario.

## 👥 Autori

Sviluppato con ❤️ per la community sportiva

## 🐛 Segnalazione Bug

Per segnalare bug o richiedere funzionalità, apri una issue nel repository.

## 📞 Supporto

Per supporto, contatta il team di sviluppo.

---

**Matchio** - Trova la tua partita, gioca con passione! ⚽🏀🎾
