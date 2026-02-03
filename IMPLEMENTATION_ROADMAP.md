# 🗺️ Matchio - Implementation Roadmap

## Priority Order (High → Low)

### 🔴 PRIORITY 1: Critical Fixes & Database Updates
**Estimated Time: 1-2 hours**

1. **Add `preferred_sport` to users table**
   - SQL migration script
   - Update User type
   - Update auth.store.ts
   - Update Profile.vue

2. **Fix Authentication Flow**
   - Ensure login redirects correctly
   - Handle guest users properly
   - Fix undefined user errors

3. **Add `player_role` to game_participants**
   - Already in database-updates.sql
   - Verify it's applied

---

### 🟠 PRIORITY 2: Sport-Specific Role Selection
**Estimated Time: 2-3 hours**

1. **Update GameDetail.vue**
   - Show role selector ONLY for "calcio"
   - Hide for other sports
   - Update join logic

2. **Update game services**
   - Pass player_role when joining
   - Handle null for non-calcio sports

3. **Update UI**
   - Conditional rendering based on sport_type
   - Clear UX for role selection

---

### 🟡 PRIORITY 3: Tournament Team Management (COMPLETE REWRITE)
**Estimated Time: 4-5 hours**

1. **Create new TournamentJoinDialog component**
   - Tab 1: Create Team
     - Team name input
     - Player list (dynamic)
     - is_complete checkbox
   - Tab 2: Join Existing Team
     - List incomplete teams only
     - Show team members

2. **Update TournamentDetail.vue**
   - Use new dialog
   - Handle edge cases
   - Prevent multiple team joins

3. **Update tournament services**
   - createTeamWithPlayers()
   - Validate team completion
   - Check user not already in team

4. **Database**
   - Ensure team_members has player_role
   - Add constraints if needed

---

### 🟢 PRIORITY 4: Leaflet Map Integration (COMPLETE)
**Estimated Time: 5-6 hours**

1. **Create LeafletMap.vue component**
   - Initialize Leaflet
   - Handle markers
   - Handle popups
   - Responsive

2. **Create MarkerPopup.vue component**
   - Field info
   - Open games count
   - CTA buttons

3. **Create FieldBottomSheet.vue component**
   - Mobile-optimized
   - Show field details
   - List open games
   - Join buttons

4. **Update Home.vue**
   - Add map section
   - Filter by sport
   - Show fields with open games

5. **Update Games.vue**
   - Add LIST/MAP toggle
   - Integrate map
   - Sync filters

6. **Import Leaflet CSS**
   - Add to main.ts
   - Ensure styles work

---

### 🔵 PRIORITY 5: UI/UX Improvements
**Estimated Time: 3-4 hours**

1. **Improve spacing and readability**
   - Consistent padding/margins
   - Better typography
   - Clear hierarchy

2. **Add skeleton loaders**
   - While fetching data
   - Better perceived performance

3. **Improve mobile UX**
   - Bottom sheets
   - Touch-friendly buttons
   - Optimized layouts

4. **Add feedback messages**
   - Snackbars for actions
   - Clear error messages
   - Success confirmations

---

### 🟣 PRIORITY 6: Testing
**Estimated Time: 3-4 hours**

1. **Setup Vitest**
   - Install dependencies
   - Configure vitest.config.ts

2. **Unit tests for stores**
   - auth.store.test.ts
   - map.store.test.ts
   - games.store.test.ts

3. **Unit tests for services**
   - maps.service.test.ts
   - games.service.test.ts

4. **Integration tests**
   - Tournament join flow
   - Game join flow with roles

---

## Total Estimated Time: 18-24 hours

## Implementation Strategy

### Session 1 (Current) - 2-3 hours
- ✅ Priority 1: Database updates & auth fixes
- ✅ Priority 2: Sport-specific role selection
- ⏸️ Start Priority 3: Tournament team management

### Session 2 - 4-5 hours
- ✅ Complete Priority 3: Tournament team management
- ✅ Start Priority 4: Leaflet map (components)

### Session 3 - 4-5 hours
- ✅ Complete Priority 4: Leaflet map (integration)
- ✅ Priority 5: UI/UX improvements

### Session 4 - 3-4 hours
- ✅ Priority 6: Testing
- ✅ Final verification
- ✅ Documentation

---

## Files to Create/Modify

### New Files
- `database-migration-preferred-sport.sql`
- `src/components/Map/LeafletMap.vue`
- `src/components/Map/MarkerPopup.vue`
- `src/components/Map/FieldBottomSheet.vue`
- `src/components/Tournament/TournamentJoinDialog.vue`
- `src/views/MapView.vue` (optional dedicated page)
- `vitest.config.ts`
- `src/**/*.test.ts` (multiple test files)

### Modified Files
- `src/types/models.ts` (add preferred_sport)
- `src/stores/auth.store.ts` (handle preferred_sport)
- `src/views/Profile.vue` (edit preferred_sport)
- `src/views/GameDetail.vue` (sport-specific roles)
- `src/views/TournamentDetail.vue` (new team management)
- `src/views/Home.vue` (add map)
- `src/views/Games.vue` (add map toggle)
- `src/services/games.service.ts` (player_role param)
- `src/services/tournaments.service.ts` (team creation logic)
- `src/main.ts` (import Leaflet CSS)
- `src/router/index.ts` (add map route if needed)
- `package.json` (add vitest)

---

## Current Session Plan

**Starting with Priority 1 & 2 (Critical Fixes)**

1. Create SQL migration for preferred_sport
2. Update User type
3. Fix auth flow
4. Implement sport-specific role selection in GameDetail
5. Test and verify

**Time: ~2-3 hours**
