/* =========================================================================
   04-security.js
   Secret Scanner: правила, энтропия Шеннона, детект хардкод-секретов
   ========================================================================= */

const SECRET_RULES = [
  // --- ИИ-провайдеры ---
  { id: 'openai',      category: 'AI Key', severity: 'CRITICAL', minEntropy: 3.3, title: 'OpenAI / DeepSeek Key',    rx: /\bsk-(?:proj-|svcacct-|admin-)?[A-Za-z0-9_-]{24,}\b/g },
  { id: 'anthropic',   category: 'AI Key', severity: 'CRITICAL', title: 'Anthropic Claude Key',     rx: /\bsk-ant-api03-[A-Za-z0-9_-]{40,}\b/g },
  { id: 'gemini',      category: 'AI Key', severity: 'CRITICAL', title: 'Google Gemini / GCP Key',  rx: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { id: 'groq',        category: 'AI Key', severity: 'CRITICAL', title: 'Groq API Key',             rx: /\bgsk_[A-Za-z0-9]{20,}\b/g },
  { id: 'openrouter',  category: 'AI Key', severity: 'CRITICAL', title: 'OpenRouter API Key',       rx: /\bsk-or-v1-[a-f0-9]{32,}\b/gi },
  { id: 'cerebras',    category: 'AI Key', severity: 'CRITICAL', title: 'Cerebras API Key',         rx: /\bcsk-[A-Za-z0-9]{20,}\b/g },
  { id: 'xai',         category: 'AI Key', severity: 'CRITICAL', title: 'xAI (Grok) API Key',       rx: /\bxai-[A-Za-z0-9]{32,}\b/g },
  { id: 'perplexity',  category: 'AI Key', severity: 'CRITICAL', title: 'Perplexity API Key',       rx: /\bpplx-[a-fA-F0-9]{32,}\b/g },
  { id: 'replicate',   category: 'AI Key', severity: 'HIGH',     title: 'Replicate API Token',      rx: /\br8_[A-Za-z0-9]{30,}\b/g },
  { id: 'huggingface', category: 'AI Key', severity: 'HIGH',     title: 'HuggingFace Token',        rx: /\bhf_[A-Za-z0-9]{25,}\b/g },

  // --- Криптокошельки, сид-фразы и криптобиржи ---
  { id: 'btc_xprv',    category: 'Crypto Wallet', severity: 'CRITICAL', title: 'BTC/BIP32 Extended Private Key', rx: /\b(?:xprv|yprv|zprv|tprv)[1-9A-HJ-NP-Za-km-z]{95,115}\b/g },
  { id: 'btc_wif',     category: 'Crypto Wallet', severity: 'CRITICAL', title: 'Bitcoin WIF Private Key',        rx: /(?:wif|btc|bitcoin|private[_-]?key|priv[_-]?key|secret)\s*[:=]\s*['"`]?([5KL][1-9A-HJ-NP-Za-km-z]{50,51})['"`]?/gi },
  { id: 'evm_priv',    category: 'Crypto Wallet', severity: 'CRITICAL', title: 'EVM / ETH / BSC Private Key',    rx: /(?:private[_-]?key|priv[_-]?key|wallet[_-]?key|eth[_-]?key|signer|deployer|secret)\s*[:=]\s*['"`]?(?:0x)?([a-fA-F0-9]{64})['"`]?/gi },
  { id: 'sol_priv',    category: 'Crypto Wallet', severity: 'CRITICAL', title: 'Solana / Base58 Private Key',    rx: /(?:private[_-]?key|secret[_-]?key|keypair|sol[_-]?key|wallet)\s*[:=]\s*['"`]?([1-9A-HJ-NP-Za-km-z]{64,88})['"`]?/gi },
  { id: 'sol_array',   category: 'Crypto Wallet', severity: 'CRITICAL', title: 'Solana Keypair Byte Array',      rx: /\[\s*(?:\d{1,3}\s*,\s*){63}\d{1,3}\s*\]/g },
  { id: 'mnemonic',    category: 'Crypto Wallet', severity: 'CRITICAL', title: 'Seed / Mnemonic Phrase (12-24)', rx: /(?:mnemonic|seed(?:[_-]?phrase)?|recovery[_-]?phrase|secret[_-]?phrase|ton[_-]?words)\s*[:=]\s*['"`]?([a-z]{3,12}(?:\s+[a-z]{3,12}){11,23})['"`]?/gi },
  { id: 'cex_api',     category: 'Crypto Exchange', severity: 'CRITICAL', minEntropy: 3.4, title: 'Crypto Exchange API Key/Secret', rx: /\b(?:binance|bybit|mexc|okx|bitget|kucoin|coinex|gateio|kraken)_[a-z0-9_]*(?:key|secret|passphrase)\s*[:=]\s*['"`]?([A-Za-z0-9+/=_-]{16,128})['"`]?/gi },

  // --- Облака, БД, платёжки, мессенджеры ---
  { id: 'aws',         category: 'Cloud',       severity: 'CRITICAL', title: 'AWS Access Key ID',        rx: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g },
  { id: 'gcp_sa',      category: 'Cloud',       severity: 'CRITICAL', title: 'GCP Service Account JSON', rx: /"type"\s*:\s*"service_account"/g },
  { id: 'github',      category: 'Auth Token',  severity: 'CRITICAL', title: 'GitHub Token',             rx: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{30,}\b/g },
  { id: 'telegram',    category: 'Bot Token',   severity: 'HIGH',     title: 'Telegram Bot Token',       rx: /\b\d{8,10}:[A-Za-z0-9_-]{35}\b/g },
  { id: 'discord',     category: 'Bot Token',   severity: 'HIGH',     title: 'Discord Bot Token',        rx: /\b[MN][A-Za-z\d]{23,25}\.[\w-]{6}\.[\w-]{27,38}\b/g },
  { id: 'slack',       category: 'Bot Token',   severity: 'HIGH',     title: 'Slack Token',              rx: /\bxox[baprs]-[0-9]{10,13}-[0-9]{10,13}-[a-zA-Z0-9]{20,32}\b/g },
  { id: 'stripe',      category: 'Payment',     severity: 'CRITICAL', title: 'Stripe Live Secret Key',   rx: /\b(?:sk|rk)_live_[0-9a-zA-Z]{24,}\b/g },
  { id: 'sendgrid',    category: 'Cloud',       severity: 'HIGH',     title: 'SendGrid API Key',         rx: /\bSG\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}\b/g },
  { id: 'digitalocean',category: 'Cloud',       severity: 'CRITICAL', title: 'DigitalOcean Token',       rx: /\bdop_v1_[a-f0-9]{64}\b/g },
  { id: 'pem',         category: 'Private Key', severity: 'CRITICAL', title: 'PEM / SSH Private Key',    rx: /-----BEGIN (?:RSA|EC|DSA|OPENSSH|PGP|ENCRYPTED) PRIVATE KEY-----/g },
  { id: 'db_uri',      category: 'Database',    severity: 'CRITICAL', title: 'DB Connection String',     rx: /\b(?:mongodb(?:\+srv)?|postgres(?:ql)?|mysql|redis|amqp):\/\/[^:\s'"]+:[^@\s'"]+@[^\s'"`]+/gi },
  { id: 'jwt',         category: 'Auth Token',  severity: 'MEDIUM',   title: 'Hardcoded JWT / Supabase', rx: /\beyJ[A-Za-z0-9_-]{12,}\.eyJ[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\b/g },

  // --- Пароли и учётки (включая .env без кавычек) ---
  { id: 'hardcoded_pass', category: 'Credentials', severity: 'HIGH', title: 'Хардкод пароля / секрета', rx: /\b(?:password|passwd|pwd|admin_pass|db_password|secret_key|api_secret|auth_token|bot_token|supabase_service_role_key)\s*[:=]\s*['"`]?([^\s'"`,;#]{6,90})['"`]?/gi }
];

function calcShannonEntropy(str) {
  if (!str) return 0;
  const freq = {};
  for (let i = 0; i < str.length; i++) freq[str[i]] = (freq[str[i]] || 0) + 1;
  let entropy = 0;
  const len = str.length;
  for (const ch in freq) {
    const p = freq[ch] / len;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}

function isEnvLikeFile(path) {
  const p = String(path || '').toLowerCase();
  const name = p.split('/').pop() || '';
  return (
    name === '.env' || name.startsWith('.env.') ||
    /\.(?:env|ini|conf|cfg|properties|yml|yaml|sh|bash|txt)$/.test(name)
  );
}

function isTestOrFixturePath(path) {
  const p = String(path || '').toLowerCase();
  return (
    /(?:^|\/)(?:__tests__|__mocks__|tests?|e2e|cypress|playwright|fixtures|stories)\//.test(p) ||
    /\.(?:test|spec|stories|mock)\.[a-z0-9]+$/i.test(p)
  );
}

function isLikelyPlaceholder(val) {
  const v = String(val || '').trim().toLowerCase();
  if (!v || v.length < 6) return true;
  if (/^(?:string|number|boolean|object|unknown|never|undefined|null|promise|record|buffer|uint8array|crypto|secret|password|passwd|token|apikey|api_key|hunter2|not-needed|oldpass|newpass|password1|password123)$/.test(v)) return true;
  if (/[(){}\[\];]/.test(v) || v.includes('=>') || v.includes('::')) return true;
  if (/^(?:your[_-]|my[_-]|example|sample|test|demo|dummy|fake|notreal|changeme|replace|insert|todo|xxx+|000+|111+|12345|none|empty|true|false|localhost|__n8n_|http:\/\/|https:\/\/)/.test(v)) return true;
  if (v.includes('example') || v.includes('replace_me') || v.includes('process.env') || v.includes('import.meta.env') || v.includes('${') || v.includes('os.getenv') || v.includes('os.environ') || v.includes('<your') || v.includes('<password>')) return true;
  // Известные публичные тестовые ключи (AWS docs, Azure Azurite)
  if (v === 'akiaiosfodnn7example' || v.startsWith('eby8vdm02xnocqflquwjpllm')) return true;
  if (/^([a-z0-9])\1{5,}$/i.test(v)) return true;
  return false;
}

function maskSecretValue(val) {
  const s = String(val || '').trim();
  if (s.length <= 10) return s.slice(0, 2) + '***' + s.slice(-2);
  return s.slice(0, 6) + '••••••' + s.slice(-4);
}

function scanCodeForSecrets(path, code) {
  if (!code || isTestOrFixturePath(path)) return [];
  const findings = [];
  const seenValues = new Set();
  const lines = code.split(/\r?\n/);
  const allowUnquoted = isEnvLikeFile(path);

  lines.forEach((rawLine, idx) => {
    const lineNum = idx + 1;
    if (rawLine.length > 2500) return;
    const lineText = rawLine.replace(/^[+-](?![+-])/, '');

    // 1. Точные правила (ключи ИИ, крипты, облаков, БД)
    for (const rule of SECRET_RULES) {
      if (rule.id === 'hardcoded_pass') continue; // обрабатываем ниже с учётом типа файла
      rule.rx.lastIndex = 0;
      let m;
      while ((m = rule.rx.exec(lineText)) !== null) {
        const extracted = (m[1] || m[0]).trim();
        // Пропускаем публичные клиентские веб-ключи Firebase (не являются секретом)
        if (rule.id === 'gemini' && /firebase|authdomain|vite_app_firebase/i.test(lineText)) continue;
        if (isLikelyPlaceholder(extracted)) continue;
        if (rule.minEntropy && calcShannonEntropy(extracted) < rule.minEntropy) continue;
        const dedupKey = `${lineNum}:${extracted}`;
        if (seenValues.has(dedupKey)) continue;
        seenValues.add(dedupKey);
        findings.push({
          path, line: lineNum, category: rule.category, severity: rule.severity,
          title: rule.title, raw: extracted, masked: maskSecretValue(extracted),
          contextLine: lineText.trim().slice(0, 140)
        });
      }
    }

    // 2. Хардкод паролей: сначала ловим значения в кавычках (сохраняя # и спецсимволы), затем без кавычек в .env/.yml
    const passRx = allowUnquoted
      ? /\b(?:password|passwd|pwd|admin_pass|db_password|secret_key|api_secret|auth_token|bot_token|supabase_service_role_key)\s*[:=]\s*(?:['"`]([^'"`\r\n]{6,120})['"`]|([^\s'"`,;#]{6,90}))/gi
      : /\b(?:password|passwd|pwd|admin_pass|db_password|secret_key|api_secret|auth_token|bot_token|supabase_service_role_key)\s*[:=]\s*['"`]([^'"`\r\n]{6,120})['"`]/gi;
    let pm;
    while ((pm = passRx.exec(lineText)) !== null) {
      const val = (pm[1] || pm[2] || '').trim();
      if (isLikelyPlaceholder(val)) continue;
      const dedupKey = `${lineNum}:${val}`;
      if (seenValues.has(dedupKey)) continue;
      seenValues.add(dedupKey);
      findings.push({
        path, line: lineNum, category: 'Credentials', severity: 'HIGH',
        title: 'Хардкод пароля / секрета', raw: val, masked: maskSecretValue(val),
        contextLine: lineText.trim().slice(0, 140)
      });
    }

    // 3. Высокоэнтропийные неизвестные токены (с отсечкой публичных ключей, адресов и camelCase-слов)
    const assignRx = allowUnquoted
      ? /\b([A-Za-z0-9_]*(?:KEY|TOKEN|SECRET|PASS|PWD|CREDENTIAL|SIGN|WALLET|PRIVATE|API)[A-Za-z0-9_]*)\s*[:=]\s*['"`]?([A-Za-z0-9+/=_-]{18,128})['"`]?(?:\s|$|,|;|#)/gi
      : /\b([A-Za-z0-9_]*(?:KEY|TOKEN|SECRET|PASS|PWD|CREDENTIAL|SIGN|WALLET|PRIVATE|API)[A-Za-z0-9_]*)\s*[:=]\s*['"`]([A-Za-z0-9+/=_-]{18,128})['"`]/gi;
    let am;
    while ((am = assignRx.exec(lineText)) !== null) {
      const varName = am[1], val = am[2];
      if (/public|pubkey|address|addr|challenge|icon|label|title|name|route/i.test(varName)) continue;
      if (/^0x[a-fA-F0-9]{40}$/.test(val)) continue; // публичный EVM-адрес, не приватный ключ
      if (isLikelyPlaceholder(val)) continue;
      if (/^[a-z]+(?:_[a-z]+)+$/i.test(val)) continue; // SNAKE_CASE константы
      if (/^[a-zA-Z]+$/.test(val) && !/^[A-Z]{24,}$/.test(val)) continue; // обычные camelCase слова без цифр (оставляем Base32/TOTP)
      const dedupKey = `${lineNum}:${val}`;
      if (seenValues.has(dedupKey)) continue;
      if (calcShannonEntropy(val) >= 3.65) {
        seenValues.add(dedupKey);
        findings.push({
          path, line: lineNum, category: 'High Entropy', severity: 'HIGH',
          title: `Подозрительный секрет (${varName})`, raw: val, masked: maskSecretValue(val),
          contextLine: lineText.trim().slice(0, 140)
        });
      }
    }
  });

  return findings;
}