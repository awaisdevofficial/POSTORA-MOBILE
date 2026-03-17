#!/usr/bin/env node
/**
 * Run on server: node patch-backend-auth.js
 * Patches server.js for mobile in-app login (return tokens when redirect_url is postora://auth/callback).
 */
const fs = require('fs');
const path = require('path');

const serverPath = process.argv[2] || path.join(__dirname, '../../backend/server.js');
let s = fs.readFileSync(serverPath, 'utf8');

// 1) Add supabaseAnon after supabaseAdmin block
const afterAdmin = `} catch (e) {
  logger.warn('supabase_admin_not_initialized', { error: e.message });
}
`;
const anonBlock = `
let supabaseAnon;
if (process.env.SUPABASE_ANON_KEY && supabaseAdmin) {
  try {
    supabaseAnon = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
  } catch (e) {}
}
`;
if (!s.includes('let supabaseAnon')) {
  s = s.replace(afterAdmin, afterAdmin + anonBlock);
}

// 2) login-email: accept redirect_url from body
s = s.replace(
  'const { email, password, redirect } = req.body || {};',
  'const { email, password, redirect, redirect_url } = req.body || {};'
);

// 3) After bcrypt success, add mobile token path. userEmail is used later so we must define it before the mobile block for signIn
const beforeUserEmail = `  const ok = await bcrypt.compare(password, pwRow.password_hash);
  if (!ok) {
    return res.status(401).json({ error: 'Incorrect password.' });
  }

  const userEmail = profile.email || emailNorm;
  const redirectPath = redirect &&`;
const mobileBlock = `  const ok = await bcrypt.compare(password, pwRow.password_hash);
  if (!ok) {
    return res.status(401).json({ error: 'Incorrect password.' });
  }

  const userEmail = profile.email || emailNorm;
  const isMobileApp = redirect_url === 'postora://auth/callback';
  if (isMobileApp && supabaseAnon) {
    const { data: sessionData, error: signInErr } = await supabaseAnon.auth.signInWithPassword({ email: userEmail, password });
    if (!signInErr && sessionData?.session) {
      logger.auth('email_login_success', { userId: profile.id });
      return res.json({ access_token: sessionData.session.access_token, refresh_token: sessionData.session.refresh_token });
    }
  }

  const redirectPath = redirect &&`;
if (!s.includes('isMobileApp')) {
  s = s.replace(beforeUserEmail, mobileBlock);
}

// 4) set-password: sync password to Supabase Auth
const setPwAfterUpsert = `    if (error) return res.status(500).json({ error: 'Failed to save password' });
    logger.auth('set_password_success', { userId: user.id });`;
const setPwWithSync = `    if (error) return res.status(500).json({ error: 'Failed to save password' });
    await supabaseAdmin.auth.admin.updateUserById(user.id, { password }).then(() => {}).catch(() => {});
    logger.auth('set_password_success', { userId: user.id });`;
if (!s.includes('updateUserById(user.id, { password })')) {
  s = s.replace(setPwAfterUpsert, setPwWithSync);
}

// 5) change-password: sync new password to Supabase Auth
const chPwAfterUpsert = `    if (error) return res.status(500).json({ error: 'Failed to update password' });
    logger.auth('change_password_success', { userId: user.id });`;
const chPwWithSync = `    if (error) return res.status(500).json({ error: 'Failed to update password' });
    await supabaseAdmin.auth.admin.updateUserById(user.id, { password: newPassword }).then(() => {}).catch(() => {});
    logger.auth('change_password_success', { userId: user.id });`;
s = s.replace(chPwAfterUpsert, chPwWithSync);

// 6) update-password (reset flow): sync to Supabase Auth
const upPwAfterUpsert = `    if (error) return res.status(500).json({ error: 'Failed to save password' });
    logger.auth('update_password_success', { userId: user.id });`;
const upPwWithSync = `    if (error) return res.status(500).json({ error: 'Failed to save password' });
    await supabaseAdmin.auth.admin.updateUserById(user.id, { password: newPassword }).then(() => {}).catch(() => {});
    logger.auth('update_password_success', { userId: user.id });`;
s = s.replace(upPwAfterUpsert, upPwWithSync);

fs.writeFileSync(serverPath, s);
console.log('Patched', serverPath);
