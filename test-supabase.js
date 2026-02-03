// Test Supabase connection and check database schema
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://owjemplrwbgcpplawygb.supabase.co';
const supabaseKey = 'sb_publishable_UMpDs08Ae0Sy-NnEI0J1NQ_tKWeEkc1';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  console.log('🔍 Testing Supabase connection...\n');

  // Test 1: Check users table
  console.log('1️⃣ Checking users table...');
  const { data: users, error: usersError } = await supabase
    .from('users')
    .select('*')
    .limit(1);
  
  if (usersError) {
    console.error('❌ Users error:', usersError.message);
  } else {
    console.log('✅ Users table accessible');
    if (users && users.length > 0) {
      console.log('   Sample user columns:', Object.keys(users[0]));
      console.log('   Sample user:', users[0]);
    }
  }

  // Test 2: Check games table
  console.log('\n2️⃣ Checking games table...');
  const { data: games, error: gamesError } = await supabase
    .from('games')
    .select('*')
    .limit(1);
  
  if (gamesError) {
    console.error('❌ Games error:', gamesError.message);
  } else {
    console.log('✅ Games table accessible');
    if (games && games.length > 0) {
      console.log('   Sample game columns:', Object.keys(games[0]));
      console.log('   Sample game:', games[0]);
    } else {
      console.log('   ⚠️  No games found in database');
    }
  }

  // Test 3: Check fields table
  console.log('\n3️⃣ Checking fields table...');
  const { data: fields, error: fieldsError } = await supabase
    .from('fields')
    .select('*')
    .limit(1);
  
  if (fieldsError) {
    console.error('❌ Fields error:', fieldsError.message);
  } else {
    console.log('✅ Fields table accessible');
    if (fields && fields.length > 0) {
      console.log('   Sample field columns:', Object.keys(fields[0]));
    }
  }

  // Test 4: Check tournaments table
  console.log('\n4️⃣ Checking tournaments table...');
  const { data: tournaments, error: tournamentsError } = await supabase
    .from('tournaments')
    .select('*')
    .limit(1);
  
  if (tournamentsError) {
    console.error('❌ Tournaments error:', tournamentsError.message);
  } else {
    console.log('✅ Tournaments table accessible');
    if (tournaments && tournaments.length > 0) {
      console.log('   Sample tournament columns:', Object.keys(tournaments[0]));
    }
  }

  // Test 5: Count records
  console.log('\n5️⃣ Counting records...');
  const { count: usersCount } = await supabase.from('users').select('*', { count: 'exact', head: true });
  const { count: gamesCount } = await supabase.from('games').select('*', { count: 'exact', head: true });
  const { count: fieldsCount } = await supabase.from('fields').select('*', { count: 'exact', head: true });
  const { count: tournamentsCount } = await supabase.from('tournaments').select('*', { count: 'exact', head: true });

  console.log(`   Users: ${usersCount || 0}`);
  console.log(`   Games: ${gamesCount || 0}`);
  console.log(`   Fields: ${fieldsCount || 0}`);
  console.log(`   Tournaments: ${tournamentsCount || 0}`);
}

testConnection().catch(console.error);
