# Duress Security System - PowerShell Deployment Script
# GKE 10th Birthday Hackathon Project
# 
# This script deploys the complete Duress Security System integrated with
# Bank of Anthos microservices on Google Kubernetes Engine

param(
    [string]$ProjectId = "preplink",
    [string]$Region = "europe-west1",
    [string]$ClusterName = "duress-security-gke-cluster",
    [switch]$SkipClusterCheck = $false
)

# Configuration
$ArtifactRegistryRepo = "duress-security"
$Zone = "europe-west1-b"

# Functions for colored output
function Write-Info {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Blue
}

function Write-Success {
    param([string]$Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

function Test-Prerequisites {
    Write-Info "Checking prerequisites..."
    
    # Check if gcloud is installed
    try {
        $null = Get-Command gcloud -ErrorAction Stop
    }
    catch {
        Write-Error "gcloud CLI is not installed. Please install it first."
        exit 1
    }
    
    # Check if kubectl is installed
    try {
        $null = Get-Command kubectl -ErrorAction Stop
    }
    catch {
        Write-Error "kubectl is not installed. Please install it first."
        exit 1
    }
    
    # Check if docker is installed
    try {
        $null = Get-Command docker -ErrorAction Stop
    }
    catch {
        Write-Error "Docker is not installed. Please install it first."
        exit 1
    }
    
    Write-Success "All prerequisites are met"
}

function Initialize-GcpProject {
    Write-Info "Setting up GCP project..."
    
    # Set the project
    gcloud config set project $ProjectId
    
    # Enable required APIs
    Write-Info "Enabling required Google Cloud APIs..."
    $apis = @(
        "container.googleapis.com",
        "cloudbuild.googleapis.com", 
        "artifactregistry.googleapis.com",
        "aiplatform.googleapis.com",
        "gkehub.googleapis.com",
        "compute.googleapis.com"
    )
    
    gcloud services enable ($apis -join " ") --project=$ProjectId
    
    Write-Success "GCP project setup complete"
}

function New-ArtifactRegistry {
    Write-Info "Setting up Artifact Registry..."
    
    # Check if repository exists
    $existingRepo = gcloud artifacts repositories describe $ArtifactRegistryRepo --location=$Region --project=$ProjectId 2>$null
    
    if ($existingRepo) {
        Write-Warning "Artifact Registry repository already exists"
    }
    else {
        # Create Artifact Registry repository
        gcloud artifacts repositories create $ArtifactRegistryRepo `
            --repository-format=docker `
            --location=$Region `
            --description="Duress Security System containers for GKE hackathon" `
            --project=$ProjectId
        
        Write-Success "Artifact Registry repository created"
    }
    
    # Configure Docker authentication
    gcloud auth configure-docker "$Region-docker.pkg.dev"
}

function Test-Cluster {
    Write-Info "Checking GKE cluster status..."
    
    $cluster = gcloud container clusters describe $ClusterName --region=$Region --project=$ProjectId 2>$null
    
    if ($cluster) {
        Write-Success "GKE cluster '$ClusterName' exists"
        
        # Get cluster credentials
        gcloud container clusters get-credentials $ClusterName --region=$Region --project=$ProjectId
        
        return $true
    }
    else {
        Write-Error "GKE cluster '$ClusterName' does not exist"
        Write-Info "Please wait for cluster creation to complete..."
        return $false
    }
}

function Initialize-WorkloadIdentity {
    Write-Info "Setting up Workload Identity..."
    
    # Check if Google Service Account exists
    $existingGsa = gcloud iam service-accounts describe "duress-gsa@$ProjectId.iam.gserviceaccount.com" --project=$ProjectId 2>$null
    
    if ($existingGsa) {
        Write-Warning "Google Service Account already exists"
    }
    else {
        gcloud iam service-accounts create duress-gsa `
            --project=$ProjectId `
            --description="Service account for Duress Security System" `
            --display-name="Duress GSA"
    }
    
    # Grant AI Platform permissions
    gcloud projects add-iam-policy-binding $ProjectId `
        --member="serviceAccount:duress-gsa@$ProjectId.iam.gserviceaccount.com" `
        --role="roles/aiplatform.user" `
        --quiet
    
    # Grant additional permissions for monitoring and logging
    gcloud projects add-iam-policy-binding $ProjectId `
        --member="serviceAccount:duress-gsa@$ProjectId.iam.gserviceaccount.com" `
        --role="roles/monitoring.metricWriter" `
        --quiet
    
    gcloud projects add-iam-policy-binding $ProjectId `
        --member="serviceAccount:duress-gsa@$ProjectId.iam.gserviceaccount.com" `
        --role="roles/logging.logWriter" `
        --quiet
    
    Write-Success "Workload Identity setup complete"
}

function Deploy-BankOfAnthos {
    Write-Info "Deploying Bank of Anthos..."
    
    try {
        # Apply Bank of Anthos JWT secret
        Invoke-WebRequest -Uri "https://raw.githubusercontent.com/GoogleCloudPlatform/bank-of-anthos/release/v0.6.7/extras/jwt/jwt-secret.yaml" -OutFile "jwt-secret.yaml"
        kubectl apply -f jwt-secret.yaml -n bank-of-anthos
        Remove-Item "jwt-secret.yaml"
        
        # Apply Bank of Anthos microservices
        kubectl apply -f "https://raw.githubusercontent.com/GoogleCloudPlatform/bank-of-anthos/release/v0.6.7/kubernetes-manifests/" -n bank-of-anthos
        
        Write-Info "Waiting for Bank of Anthos services to be ready..."
        kubectl wait --for=condition=available --timeout=300s deployment --all -n bank-of-anthos
        
        Write-Success "Bank of Anthos deployment complete"
    }
    catch {
        Write-Warning "Some Bank of Anthos services may still be starting"
    }
}

function Deploy-DuressSecuritySystem {
    Write-Info "Deploying Duress Security System..."
    
    # Apply manifests in order
    kubectl apply -f "kubernetes/manifests/00-namespaces-config.yaml"
    kubectl apply -f "kubernetes/manifests/01-databases.yaml"
    kubectl apply -f "kubernetes/manifests/02-workload-identity.yaml"
    
    # Wait for databases to be ready
    Write-Info "Waiting for databases to be ready..."
    kubectl wait --for=condition=available --timeout=300s deployment/postgres -n duress-security
    kubectl wait --for=condition=available --timeout=300s deployment/redis -n duress-security
    
    # Apply core services
    kubectl apply -f "kubernetes/manifests/03-core-services.yaml"
    kubectl apply -f "kubernetes/manifests/04-alert-admin-services.yaml"
    kubectl apply -f "kubernetes/manifests/05-ai-agents.yaml"
    
    # Apply networking and monitoring
    kubectl apply -f "kubernetes/manifests/06-ingress-networking.yaml"
    kubectl apply -f "kubernetes/manifests/07-monitoring.yaml"
    
    Write-Success "Duress Security System manifests applied"
}

function Set-WorkloadIdentityBindings {
    Write-Info "Setting up Workload Identity bindings..."
    
    # Wait for service accounts to be created
    Start-Sleep -Seconds 10
    
    # Bind Google Service Account to Kubernetes Service Accounts
    gcloud iam service-accounts add-iam-policy-binding `
        "duress-gsa@$ProjectId.iam.gserviceaccount.com" `
        --role roles/iam.workloadIdentityUser `
        --member "serviceAccount:$ProjectId.svc.id.goog[duress-security/duress-workload-identity]" `
        --project=$ProjectId
    
    gcloud iam service-accounts add-iam-policy-binding `
        "duress-gsa@$ProjectId.iam.gserviceaccount.com" `
        --role roles/iam.workloadIdentityUser `
        --member "serviceAccount:$ProjectId.svc.id.goog[ai-agents/ai-workload-identity]" `
        --project=$ProjectId
    
    Write-Success "Workload Identity bindings complete"
}

function Wait-ForDeployments {
    Write-Info "Waiting for all deployments to be ready..."
    
    try {
        # Wait for Duress Security System services
        kubectl wait --for=condition=available --timeout=600s deployment --all -n duress-security
    }
    catch {
        Write-Warning "Some Duress services may still be starting"
    }
    
    try {
        # Wait for AI Agent services
        kubectl wait --for=condition=available --timeout=600s deployment --all -n ai-agents
    }
    catch {
        Write-Warning "Some AI agent services may still be starting"
    }
    
    Write-Success "Deployment wait complete"
}

function Show-ServiceUrls {
    Write-Info "Getting service URLs..."
    
    Write-Host ""
    Write-Host "==========================================" -ForegroundColor Cyan
    Write-Host "🎉 DEPLOYMENT COMPLETE! 🎉" -ForegroundColor Cyan
    Write-Host "==========================================" -ForegroundColor Cyan
    Write-Host ""
    
    # Get LoadBalancer IP for frontend
    try {
        $frontendIp = kubectl get service duress-frontend-lb -n duress-security -o jsonpath='{.status.loadBalancer.ingress[0].ip}' 2>$null
        if (-not $frontendIp) { $frontendIp = "Pending..." }
    }
    catch {
        $frontendIp = "Pending..."
    }
    
    Write-Host "📊 Duress Security System URLs:" -ForegroundColor Yellow
    Write-Host "   Frontend: http://$frontendIp (when IP is assigned)"
    Write-Host "   Admin Dashboard: http://$frontendIp/admin (when IP is assigned)"
    Write-Host ""
    
    # Get Bank of Anthos frontend IP
    try {
        $bankFrontendIp = kubectl get service frontend -n bank-of-anthos -o jsonpath='{.status.loadBalancer.ingress[0].ip}' 2>$null
        if (-not $bankFrontendIp) { $bankFrontendIp = "Pending..." }
    }
    catch {
        $bankFrontendIp = "Pending..."
    }
    
    Write-Host "🏦 Bank of Anthos URLs:" -ForegroundColor Yellow
    Write-Host "   Frontend: http://$bankFrontendIp (when IP is assigned)"
    Write-Host ""
    
    # Get monitoring URLs
    Write-Host "📈 Monitoring URLs (use kubectl port-forward):" -ForegroundColor Yellow
    Write-Host "   Prometheus: kubectl port-forward -n duress-security svc/prometheus 9090:9090"
    Write-Host "   Grafana: kubectl port-forward -n duress-security svc/grafana 3000:3000 (admin/hackathon2025)"
    Write-Host "   Jaeger: kubectl port-forward -n duress-security svc/jaeger 16686:16686"
    Write-Host ""
    
    Write-Host "🔧 Useful Commands:" -ForegroundColor Yellow
    Write-Host "   Check pods: kubectl get pods --all-namespaces"
    Write-Host "   Check services: kubectl get services --all-namespaces"
    Write-Host "   View logs: kubectl logs -f deployment/auth-gateway -n duress-security"
    Write-Host ""
    
    Write-Host "🚀 Hackathon Features Deployed:" -ForegroundColor Green
    Write-Host "   ✅ Google Kubernetes Engine (GKE)"
    Write-Host "   ✅ Google AI Models (Gemini integration)"
    Write-Host "   ✅ Agent Development Kit (ADK)"
    Write-Host "   ✅ Model Context Protocol (MCP)"
    Write-Host "   ✅ Agent2Agent (A2A) protocol"
    Write-Host "   ✅ Bank of Anthos integration"
    Write-Host "   ✅ Complete monitoring stack"
    Write-Host ""
}

function Show-Troubleshooting {
    Write-Host "🔍 Troubleshooting:" -ForegroundColor Yellow
    Write-Host "   If services are not ready, check:"
    Write-Host "   - kubectl describe pods -n duress-security"
    Write-Host "   - kubectl logs -l hackathon=gke-turns-10 --all-containers=true"
    Write-Host "   - kubectl get events --sort-by=.metadata.creationTimestamp"
    Write-Host ""
}

# Main deployment function
function Start-Deployment {
    Write-Host "============================================================================" -ForegroundColor Cyan
    Write-Host "🚀 Duress Security System - GKE Hackathon Deployment" -ForegroundColor Cyan
    Write-Host "============================================================================" -ForegroundColor Cyan
    Write-Host ""
    
    Test-Prerequisites
    Initialize-GcpProject
    New-ArtifactRegistry
    
    # Check if cluster exists
    if (-not $SkipClusterCheck -and -not (Test-Cluster)) {
        Write-Error "Please create the GKE cluster first and run this script again"
        exit 1
    }
    
    Initialize-WorkloadIdentity
    Deploy-BankOfAnthos
    Deploy-DuressSecuritySystem
    Set-WorkloadIdentityBindings
    Wait-ForDeployments
    Show-ServiceUrls
    Show-Troubleshooting
    
    Write-Success "🎉 Duress Security System deployment complete! 🎉"
}

# Run the deployment
Start-Deployment
