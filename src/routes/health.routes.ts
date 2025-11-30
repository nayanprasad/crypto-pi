import { Elysia, t } from "elysia";
import { HealthController } from "../controllers/health.controller";

/**
 * Health Routes
 * Defines all health check and monitoring endpoints
 */
export const healthRoutes = (app: Elysia) => {
  const controller = new HealthController();

  return app.group("/health", (app) =>
    app
      /**
       * GET /health
       * Basic health check
       */
      .get("/", (context) => controller.basicHealthCheck(context), {
        detail: {
          summary: "Basic Health Check",
          description: "Returns basic API health status and uptime information",
          tags: ["Health"]
        }
      })

      /**
       * GET /health/detailed
       * Detailed health check with service status
       */
      .get("/detailed", (context) => controller.detailedHealthCheck(context), {
        detail: {
          summary: "Detailed Health Check",
          description: "Returns detailed health status of all services and dependencies",
          tags: ["Health"]
        }
      })

      /**
       * GET /health/readiness
       * Kubernetes readiness probe
       */
      .get("/readiness", (context) => controller.readinessCheck(context), {
        detail: {
          summary: "Readiness Probe",
          description: "Kubernetes readiness probe endpoint to check if service is ready to accept traffic",
          tags: ["Health", "Kubernetes"]
        }
      })

      /**
       * GET /health/liveness
       * Kubernetes liveness probe
       */
      .get("/liveness", (context) => controller.livenessCheck(context), {
        detail: {
          summary: "Liveness Probe",
          description: "Kubernetes liveness probe endpoint to check if service is alive and responding",
          tags: ["Health", "Kubernetes"]
        }
      })
  )
  /**
   * GET /metrics
   * Prometheus-style metrics endpoint
   */
  .get("/metrics", (context) => controller.getMetrics(context), {
    detail: {
      summary: "Application Metrics",
      description: "Returns application and system metrics for monitoring and observability",
      tags: ["Metrics", "Monitoring"]
    }
  });
};
