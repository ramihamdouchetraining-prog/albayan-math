# Bayan platform: connect the Telegram bot to the recovery functions (supabase/015_recovery.sql).
# Run it yourself in PowerShell. The bot token is typed here and sent only to api.telegram.org.
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$config = Get-Content -Raw -Encoding UTF8 (Join-Path $PSScriptRoot '..\js\config.js')
$url = [regex]::Match($config, "supabaseUrl:\s*'([^']+)'").Groups[1].Value.TrimEnd('/')
$anon = [regex]::Match($config, "supabaseKey:\s*'([^']+)'").Groups[1].Value
if (-not $url -or -not $anon) { throw 'Supabase settings not found in js/config.js' }

$secure = Read-Host 'Bot token (from @BotFather)' -AsSecureString
$token = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)).Trim()
$secret = (Read-Host 'telegram_webhook_secret (shown after running 015_recovery.sql)').Trim()
if ($secret -notmatch '^[0-9a-f]{48}$') { throw 'The secret must be the 48 characters shown by the SQL editor.' }

$api = "https://api.telegram.org/bot$token"
$me = Invoke-RestMethod "$api/getMe"
$body = @{ url = "$url/rest/v1/rpc/tg_webhook?apikey=$anon"; secret_token = $secret; allowed_updates = @('message'); drop_pending_updates = $true } | ConvertTo-Json
$set = Invoke-RestMethod "$api/setWebhook" -Method Post -ContentType 'application/json' -Body $body
Write-Host "Webhook: $($set.description)"
Write-Host ''
Write-Host 'Now run this line in the Supabase SQL editor:' -ForegroundColor Yellow
Write-Host "select public.rec_set('tg_bot', '$($me.result.username)');" -ForegroundColor Cyan
Write-Host ''
Write-Host 'Then open the bot in Telegram, press Start: it must answer with a code.'
$info = Invoke-RestMethod "$api/getWebhookInfo"
if ($info.result.last_error_message) { Write-Host "Last webhook error: $($info.result.last_error_message)" -ForegroundColor Red }
