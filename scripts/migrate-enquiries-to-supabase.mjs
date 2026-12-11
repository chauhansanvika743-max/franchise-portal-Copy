#!/usr/bin/env node
/**
 * Non-destructive idempotent migration script for legacy local JSON enquiries -> Supabase PostgreSQL.
 *
 * Usage:
 *   SUPABASE_URL=https://xxx.supabase.co SUPABASE_SERVICE_ROLE_KEY=eyJ... node scripts/migrate-enquiries-to-supabase.mjs
 *
 * Rules:
 * - Never deletes existing enquiry records from the source JSON file.
 * - Preserves reference_id, submission_key, and created_at timestamps.
 * - Safe to run multiple times (idempotent upsert on submission_key).
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const VALID_TIERS = new Set([
  'Tier 1 (Approx. ₹7.5 Crore)',
  'Tier 2 (Approx. ₹2.5 Crore)',
  'Tier 3 (NA — Awaiting Confirmation)',
]);

function normalizeText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function normalizeMobile(value) {
  if (typeof value !== 'string') return '';
  const digits = value.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

async function run() {
  const sourcePath = path.resolve(
    process.cwd(),
    process.env.ENQUIRIES_JSON_PATH || 'data/franchise_enquiries.json'
  );

  let rawContent = '';
  try {
    rawContent = await fs.readFile(sourcePath, 'utf-8');
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      console.log(`No legacy JSON file found at ${sourcePath}. 0 records require migration.`);
      return;
    }
    throw err;
  }

  const parsed = JSON.parse(rawContent);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    console.log(`Legacy JSON at ${sourcePath} contains 0 records. Nothing to migrate.`);
    return;
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    console.error(
      'ERROR: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables are required to migrate records.'
    );
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const rowsToUpsert = [];
  const skipped = [];

  for (const [index, rec] of parsed.entries()) {
    const name = normalizeText(rec?.name, 100);
    const mobile = normalizeMobile(rec?.mobile);
    const email = normalizeText(rec?.email, 254).toLowerCase();
    const city = normalizeText(rec?.city, 80);
    const state = normalizeText(rec?.state, 80);
    const investmentCategory = VALID_TIERS.has(rec?.investmentCategory)
      ? rec.investmentCategory
      : 'Tier 3 (NA — Awaiting Confirmation)';
    const showroomDetails = normalizeText(rec?.showroomDetails, 600);
    const referenceId =
      normalizeText(rec?.referenceId, 40) ||
      `KJ-MIG-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const submissionKey =
      normalizeText(rec?.submissionKey, 80) ||
      crypto
        .createHash('sha256')
        .update(`${email}|${mobile}|${city.toLowerCase()}`)
        .digest('hex')
        .slice(0, 24);

    if (
      name.length < 2 ||
      !/^[6-9]\d{9}$/.test(mobile) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ||
      city.length < 2 ||
      state.length < 2 ||
      showroomDetails.length < 15
    ) {
      skipped.push({ index, referenceId, reason: 'Failed field constraint validation' });
      continue;
    }

    rowsToUpsert.push({
      reference_id: referenceId,
      submission_key: submissionKey,
      name,
      mobile,
      email,
      city,
      state,
      investment_category: investmentCategory,
      showroom_details: showroomDetails,
      acknowledged_terms: true,
      created_at: rec?.createdAt ? new Date(rec.createdAt).toISOString() : new Date().toISOString(),
    });
  }

  if (rowsToUpsert.length > 0) {
    const { error } = await supabase
      .from('franchise_enquiries')
      .upsert(rowsToUpsert, { onConflict: 'submission_key', ignoreDuplicates: false });

    if (error) {
      console.error('Supabase upsert failed:', error.message);
      process.exit(1);
    }
  }

  const { count } = await supabase
    .from('franchise_enquiries')
    .select('id', { count: 'exact', head: true });

  console.log(
    JSON.stringify(
      {
        status: 'completed',
        migratedOrUpdated: rowsToUpsert.length,
        skippedCount: skipped.length,
        skipped,
        totalRowsInSupabase: count ?? 'unknown',
        sourceFileRetained: sourcePath,
      },
      null,
      2
    )
  );
}

run().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
