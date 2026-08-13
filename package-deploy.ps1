# Script de Empaquetado Automático para Despliegue en VPS (Next.js Standalone)
Write-Host "🚀 Iniciando proceso de compilación y empaquetado..." -ForegroundColor Cyan

# 1. Compilar Next.js en modo standalone
Write-Host "📦 Compilando proyecto en modo Standalone..." -ForegroundColor Yellow
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error en la compilación. Revisa los errores superiores." -ForegroundColor Red
    exit 1
}

# 2. Copiar archivos estáticos necesarios para Next.js Standalone
Write-Host "📂 Copiando archivos estáticos (.next/static y public)..." -ForegroundColor Yellow
if (Test-Path "public") {
    Copy-Item -Path "public" -Destination ".next/standalone/public" -Recurse -Force
}

if (Test-Path ".next/static") {
    Copy-Item -Path ".next/static" -Destination ".next/standalone/.next/static" -Recurse -Force
}

# 3. Copiar archivo ecosystem.config.js
if (Test-Path "ecosystem.config.js") {
    Copy-Item -Path "ecosystem.config.js" -Destination ".next/standalone/ecosystem.config.js" -Force
}

# 4. Crear archivo ZIP listo para FTP
Write-Host "🤐 Comprimiendo paquete de despliegue deploy-vyma-frontend.zip..." -ForegroundColor Yellow
if (Test-Path "deploy-vyma-frontend.zip") {
    Remove-Item "deploy-vyma-frontend.zip" -Force
}

Compress-Archive -Path ".next/standalone/*" -DestinationPath "deploy-vyma-frontend.zip" -Force

Write-Host "✅ ¡Proceso finalizado con éxito!" -ForegroundColor Green
Write-Host "📌 Archivo generado: deploy-vyma-frontend.zip listo para subir por FTP." -ForegroundColor Cyan
