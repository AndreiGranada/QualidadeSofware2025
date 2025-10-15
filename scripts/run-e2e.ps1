# Inicia servidor mock, executa coleção Postman com Newman e encerra
$ErrorActionPreference = 'Stop'

# Iniciar servidor em background
Write-Host 'Iniciando servidor mock (test-server.js) ...'
$server = Start-Process -FilePath "node" -ArgumentList "test-server.js" -NoNewWindow -PassThru

try {
  # Aguardar subir
  Start-Sleep -Seconds 1.5

  Write-Host 'Executando E2E (Newman)...'
  $scriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
  $backendRoot = Split-Path -Parent $scriptRoot
  $repoRoot = Split-Path -Parent $backendRoot
  $e2eDir = Join-Path $repoRoot 'tests-e2e-postman'
  $collection = Join-Path $e2eDir 'restaurante.postman_collection.json'
  $environment = Join-Path $e2eDir 'restaurante.postman_environment.json'

  npx newman run "$collection" -e "$environment"
}
finally {
  Write-Host 'Encerrando servidor mock...'
  if ($server -and !$server.HasExited) { $server.CloseMainWindow() | Out-Null; Start-Sleep -Milliseconds 300; if (!$server.HasExited) { $server.Kill() } }
}
