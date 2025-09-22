#!/bin/bash

# ============================================================================
# Duress Security System - GKE Deployment Script
# GKE 10th Birthday Hackathon Project
# 
# This script deploys the complete Duress Security System integrated with
# Bank of Anthos microservices on Google Kubernetes Engine
# ============================================================================

set -e

# Configuration
export PROJECT_ID="preplink"
export REGION="europe-west1"
export ZONE="europe-west1-b"
export CLUSTER_NAME="duress-security-gke-cluster"
export ARTIFACT_REGISTRY_REPO="duress-security"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_prerequisites() {
    log_info "Checking prerequisites..."
    
    # Check if gcloud is installed
    if ! command -v gcloud &> /dev/null; then
        log_error "gcloud CLI is not installed. Please install it first."
        exit 1
    fi
    
    # Check if kubectl is installed
    if ! command -v kubectl &> /dev/null; then
        log_error "kubectl is not installed. Please install it first."
        exit 1
    fi
    
    # Check if docker is installed
    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed. Please install it first."
        exit 1
    fi
    
    log_success "All prerequisites are met"
}

setup_gcp_project() {
    log_info "Setting up GCP project..."
    
    # Set the project
    gcloud config set project ${PROJECT_ID}
    
    # Enable required APIs
    log_info "Enabling required Google Cloud APIs..."
    gcloud services enable \
        container.googleapis.com \
        cloudbuild.googleapis.com \
        artifactregistry.googleapis.com \
        aiplatform.googleapis.com \
        gkehub.googleapis.com \
        compute.googleapis.com \
        --project=${PROJECT_ID}
    
    log_success "GCP project setup complete"
}

create_artifact_registry() {
    log_info "Setting up Artifact Registry..."
    
    # Check if repository exists
    if gcloud artifacts repositories describe ${ARTIFACT_REGISTRY_REPO} \
        --location=${REGION} --project=${PROJECT_ID} >/dev/null 2>&1; then
        log_warning "Artifact Registry repository already exists"
    else
        # Create Artifact Registry repository
        gcloud artifacts repositories create ${ARTIFACT_REGISTRY_REPO} \
            --repository-format=docker \
            --location=${REGION} \
            --description="Duress Security System containers for GKE hackathon" \
            --project=${PROJECT_ID}
        
        log_success "Artifact Registry repository created"
    fi
    
    # Configure Docker authentication
    gcloud auth configure-docker ${REGION}-docker.pkg.dev
}

check_cluster() {
    log_info "Checking GKE cluster status..."
    
    if gcloud container clusters describe ${CLUSTER_NAME} \
        --region=${REGION} --project=${PROJECT_ID} >/dev/null 2>&1; then
        log_success "GKE cluster '${CLUSTER_NAME}' exists"
        
        # Get cluster credentials
        gcloud container clusters get-credentials ${CLUSTER_NAME} \
            --region=${REGION} --project=${PROJECT_ID}
        
        return 0
    else
        log_error "GKE cluster '${CLUSTER_NAME}' does not exist"
        log_info "Please wait for cluster creation to complete..."
        return 1
    fi
}

setup_workload_identity() {
    log_info "Setting up Workload Identity..."
    
    # Create Google Service Account
    if gcloud iam service-accounts describe duress-gsa@${PROJECT_ID}.iam.gserviceaccount.com \
        --project=${PROJECT_ID} >/dev/null 2>&1; then
        log_warning "Google Service Account already exists"
    else
        gcloud iam service-accounts create duress-gsa \
            --project=${PROJECT_ID} \
            --description="Service account for Duress Security System" \
            --display-name="Duress GSA"
    fi
    
    # Grant AI Platform permissions
    gcloud projects add-iam-policy-binding ${PROJECT_ID} \
        --member="serviceAccount:duress-gsa@${PROJECT_ID}.iam.gserviceaccount.com" \
        --role="roles/aiplatform.user" \
        --quiet
    
    # Grant additional permissions for monitoring and logging
    gcloud projects add-iam-policy-binding ${PROJECT_ID} \
        --member="serviceAccount:duress-gsa@${PROJECT_ID}.iam.gserviceaccount.com" \
        --role="roles/monitoring.metricWriter" \
        --quiet
    
    gcloud projects add-iam-policy-binding ${PROJECT_ID} \
        --member="serviceAccount:duress-gsa@${PROJECT_ID}.iam.gserviceaccount.com" \
        --role="roles/logging.logWriter" \
        --quiet
    
    log_success "Workload Identity setup complete"
}

deploy_bank_of_anthos() {
    log_info "Deploying Bank of Anthos..."
    
    # Apply Bank of Anthos JWT secret
    kubectl apply -f https://raw.githubusercontent.com/GoogleCloudPlatform/bank-of-anthos/release/v0.6.7/extras/jwt/jwt-secret.yaml -n bank-of-anthos --dry-run=client -o yaml | kubectl apply -f -
    
    # Apply Bank of Anthos microservices
    kubectl apply -f https://raw.githubusercontent.com/GoogleCloudPlatform/bank-of-anthos/release/v0.6.7/kubernetes-manifests/ -n bank-of-anthos
    
    log_info "Waiting for Bank of Anthos services to be ready..."
    kubectl wait --for=condition=available --timeout=300s deployment --all -n bank-of-anthos || log_warning "Some Bank of Anthos services may still be starting"
    
    log_success "Bank of Anthos deployment complete"
}

deploy_duress_security_system() {
    log_info "Deploying Duress Security System..."
    
    # Apply manifests in order
    kubectl apply -f kubernetes/manifests/00-namespaces-config.yaml
    kubectl apply -f kubernetes/manifests/01-databases.yaml
    kubectl apply -f kubernetes/manifests/02-workload-identity.yaml
    
    # Wait for databases to be ready
    log_info "Waiting for databases to be ready..."
    kubectl wait --for=condition=available --timeout=300s deployment/postgres -n duress-security
    kubectl wait --for=condition=available --timeout=300s deployment/redis -n duress-security
    
    # Apply core services
    kubectl apply -f kubernetes/manifests/03-core-services.yaml
    kubectl apply -f kubernetes/manifests/04-alert-admin-services.yaml
    kubectl apply -f kubernetes/manifests/05-ai-agents.yaml
    
    # Apply networking and monitoring
    kubectl apply -f kubernetes/manifests/06-ingress-networking.yaml
    kubectl apply -f kubernetes/manifests/07-monitoring.yaml
    
    log_success "Duress Security System manifests applied"
}

setup_workload_identity_bindings() {
    log_info "Setting up Workload Identity bindings..."
    
    # Wait for service accounts to be created
    sleep 10
    
    # Bind Google Service Account to Kubernetes Service Accounts
    gcloud iam service-accounts add-iam-policy-binding \
        duress-gsa@${PROJECT_ID}.iam.gserviceaccount.com \
        --role roles/iam.workloadIdentityUser \
        --member "serviceAccount:${PROJECT_ID}.svc.id.goog[duress-security/duress-workload-identity]" \
        --project=${PROJECT_ID}
    
    gcloud iam service-accounts add-iam-policy-binding \
        duress-gsa@${PROJECT_ID}.iam.gserviceaccount.com \
        --role roles/iam.workloadIdentityUser \
        --member "serviceAccount:${PROJECT_ID}.svc.id.goog[ai-agents/ai-workload-identity]" \
        --project=${PROJECT_ID}
    
    log_success "Workload Identity bindings complete"
}

wait_for_deployments() {
    log_info "Waiting for all deployments to be ready..."
    
    # Wait for Duress Security System services
    kubectl wait --for=condition=available --timeout=600s deployment --all -n duress-security || log_warning "Some Duress services may still be starting"
    
    # Wait for AI Agent services
    kubectl wait --for=condition=available --timeout=600s deployment --all -n ai-agents || log_warning "Some AI agent services may still be starting"
    
    log_success "Deployment wait complete"
}

get_service_urls() {
    log_info "Getting service URLs..."
    
    echo ""
    echo "=========================================="
    echo "🎉 DEPLOYMENT COMPLETE! 🎉"
    echo "=========================================="
    echo ""
    
    # Get LoadBalancer IP for frontend
    FRONTEND_IP=$(kubectl get service duress-frontend-lb -n duress-security -o jsonpath='{.status.loadBalancer.ingress[0].ip}' 2>/dev/null || echo "Pending...")
    
    echo "📊 Duress Security System URLs:"
    echo "   Frontend: http://${FRONTEND_IP} (when IP is assigned)"
    echo "   Admin Dashboard: http://${FRONTEND_IP}/admin (when IP is assigned)"
    echo ""
    
    # Get Bank of Anthos frontend IP
    BANK_FRONTEND_IP=$(kubectl get service frontend -n bank-of-anthos -o jsonpath='{.status.loadBalancer.ingress[0].ip}' 2>/dev/null || echo "Pending...")
    echo "🏦 Bank of Anthos URLs:"
    echo "   Frontend: http://${BANK_FRONTEND_IP} (when IP is assigned)"
    echo ""
    
    # Get monitoring URLs
    echo "📈 Monitoring URLs (use kubectl port-forward):"
    echo "   Prometheus: kubectl port-forward -n duress-security svc/prometheus 9090:9090"
    echo "   Grafana: kubectl port-forward -n duress-security svc/grafana 3000:3000 (admin/hackathon2025)"
    echo "   Jaeger: kubectl port-forward -n duress-security svc/jaeger 16686:16686"
    echo ""
    
    echo "🔧 Useful Commands:"
    echo "   Check pods: kubectl get pods --all-namespaces"
    echo "   Check services: kubectl get services --all-namespaces"
    echo "   View logs: kubectl logs -f deployment/auth-gateway -n duress-security"
    echo ""
    
    echo "🚀 Hackathon Features Deployed:"
    echo "   ✅ Google Kubernetes Engine (GKE)"
    echo "   ✅ Google AI Models (Gemini integration)"
    echo "   ✅ Agent Development Kit (ADK)"
    echo "   ✅ Model Context Protocol (MCP)"
    echo "   ✅ Agent2Agent (A2A) protocol"
    echo "   ✅ Bank of Anthos integration"
    echo "   ✅ Complete monitoring stack"
    echo ""
}

print_troubleshooting() {
    echo "🔍 Troubleshooting:"
    echo "   If services are not ready, check:"
    echo "   - kubectl describe pods -n duress-security"
    echo "   - kubectl logs -l hackathon=gke-turns-10 --all-containers=true"
    echo "   - kubectl get events --sort-by=.metadata.creationTimestamp"
    echo ""
}

# Main deployment flow
main() {
    echo "============================================================================"
    echo "🚀 Duress Security System - GKE Hackathon Deployment"
    echo "============================================================================"
    echo ""
    
    check_prerequisites
    setup_gcp_project
    create_artifact_registry
    
    # Check if cluster exists
    if ! check_cluster; then
        log_error "Please create the GKE cluster first and run this script again"
        exit 1
    fi
    
    setup_workload_identity
    deploy_bank_of_anthos
    deploy_duress_security_system
    setup_workload_identity_bindings
    wait_for_deployments
    get_service_urls
    print_troubleshooting
    
    log_success "🎉 Duress Security System deployment complete! 🎉"
}

# Run main function
main "$@"
