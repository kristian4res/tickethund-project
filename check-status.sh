#!/bin/bash

# TicketHund Status Monitor
echo "TicketHund Status Monitor"
echo "================================"

# Check Kubernetes context
echo "Kubernetes Context: $(kubectl config current-context)"
echo ""

# Check ingress controller
echo "Ingress Controller:"
kubectl get pods -n ingress-nginx | grep -E "NAME|controller"
echo ""

# Check secrets
echo "Secrets:"
kubectl get secrets | grep -E "NAME|jwt-secret|stripe-secret"
echo ""

# Check pods status
echo "Services Status:"
kubectl get pods
echo ""

# Check services
echo "Services:"
kubectl get services
echo ""

# Check ingress
echo "Ingress Rules:"
kubectl get ingress
echo ""

# Test endpoints
echo "Testing Endpoints:"
echo "Main app: http://tickethund.dev"
echo "Testing connectivity..."

if curl -s -o /dev/null -w "%{http_code}" http://tickethund.dev --connect-timeout 5 | grep -q "200\|301\|302"; then
    echo "✅ Main application is responding"
else
    echo "⚠️  Main application not yet ready"
fi

echo ""
echo "Quick Commands:"
echo "  View logs: kubectl logs -l app=[service-name]"
echo "  Restart pod: kubectl delete pod [pod-name]"
echo "  Port forward: kubectl port-forward svc/[service-name] [local-port]:[service-port]"
