# Build and Push All Duress Security System Containers
# PowerShell Script for Docker Image Build and Push

param(
    [string]$ProjectId = "preplink",
    [string]$Region = "europe-west1",
    [string]$Repository = "duress-security"
)

$BaseRegistry = "$Region-docker.pkg.dev/$ProjectId/$Repository"

# Colors for output
function Write-Info {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Blue
}

function Write-Success {
    param([string]$Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

function Write-Error {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

# Function to build and push a Docker image
function Build-And-Push {
    param(
        [string]$ServiceName,
        [string]$DockerfilePath,
        [string]$BuildContext = "."
    )
    
    Write-Info "Building $ServiceName..."
    
    $ImageTag = "$BaseRegistry/${ServiceName}:latest"
    
    try {
        # Build the image
        Push-Location $BuildContext
        docker build -f $DockerfilePath -t $ImageTag .
        
        if ($LASTEXITCODE -ne 0) {
            Write-Error "Failed to build $ServiceName"
            return $false
        }
        
        # Push the image
        Write-Info "Pushing $ServiceName to registry..."
        docker push $ImageTag
        
        if ($LASTEXITCODE -ne 0) {
            Write-Error "Failed to push $ServiceName"
            return $false
        }
        
        Write-Success "$ServiceName built and pushed successfully!"
        return $true
    }
    catch {
        Write-Error "Error building $ServiceName`: $($_.Exception.Message)"
        return $false
    }
    finally {
        Pop-Location
    }
}

# Build all services
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "🐳 Building Duress Security System Images" -ForegroundColor Cyan  
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$BuildResults = @{}

# Build Frontend
Write-Info "Building Frontend..."
$BuildResults["frontend"] = Build-And-Push -ServiceName "frontend" -DockerfilePath "frontend/Dockerfile" -BuildContext "."

# Build each microservice
$Services = @(
    "auth-gateway",
    "security-monitor", 
    "decoy-orchestrator",
    "data-generator",
    "alert-orchestrator",
    "admin-dashboard",
    "mcp-client"
)

foreach ($Service in $Services) {
    $DockerfilePath = "apps/$Service/Dockerfile"
    $BuildContext = "apps/$Service"
    
    if (Test-Path $DockerfilePath) {
        Write-Info "Building $Service..."
        $BuildResults[$Service] = Build-And-Push -ServiceName $Service -DockerfilePath $DockerfilePath -BuildContext $BuildContext
    }
    else {
        Write-Error "Dockerfile not found for $Service at $DockerfilePath"
        $BuildResults[$Service] = $false
    }
}

# Build AI Agents (if they have Dockerfiles)
$AIServices = @("gemini-agent", "mcp-server", "adk-registry", "a2a-discovery")

foreach ($AIService in $AIServices) {
    $DockerfilePath = "ai-agents/$AIService/Dockerfile"
    $BuildContext = "ai-agents/$AIService"
    
    if (Test-Path $DockerfilePath) {
        Write-Info "Building $AIService..."
        $BuildResults[$AIService] = Build-And-Push -ServiceName $AIService -DockerfilePath $DockerfilePath -BuildContext $BuildContext
    }
    else {
        Write-Info "No Dockerfile found for $AIService, skipping..."
        $BuildResults[$AIService] = $null
    }
}

# Summary
Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "📊 Build Summary" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan

$SuccessCount = 0
$FailureCount = 0

foreach ($Service in $BuildResults.Keys) {
    $Result = $BuildResults[$Service]
    if ($Result -eq $true) {
        Write-Host "✅ $Service" -ForegroundColor Green
        $SuccessCount++
    }
    elseif ($Result -eq $false) {
        Write-Host "❌ $Service" -ForegroundColor Red
        $FailureCount++
    }
    else {
        Write-Host "⏭️ $Service (skipped)" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "Total: $SuccessCount successful, $FailureCount failed" -ForegroundColor $(if ($FailureCount -eq 0) { "Green" } else { "Yellow" })

if ($SuccessCount -gt 0) {
    Write-Host ""
    Write-Host "🚀 Next Steps:" -ForegroundColor Cyan
    Write-Host "1. Restart failed pods: kubectl rollout restart deployment --all -n duress-security"
    Write-Host "2. Watch pod status: kubectl get pods -n duress-security -w"
    Write-Host "3. Check frontend: http://35.195.4.202"
}

Write-Host ""
Write-Success "🎉 Build process complete!"
