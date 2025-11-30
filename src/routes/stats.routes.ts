import { Elysia, t } from "elysia";
import { TransactionController } from "../controllers/transaction.controller";

/**
 * Statistics Routes
 * Defines endpoints for transaction statistics and analytics
 */
export const statsRoutes = (app: Elysia) => {
  const controller = new TransactionController();

  return app.group("/api/v1/stats", (app) =>
    app
      /**
       * GET /api/v1/stats
       * Get transaction statistics
       */
      .get("/", (context) => controller.getTransactionStats(context), {
        query: t.Object({
          days: t.Optional(t.String())
        }),
        detail: {
          summary: "Get Transaction Statistics",
          description: "Returns transaction volume, success rate, and other business metrics",
          tags: ["Statistics", "Analytics"]
        }
      })

      /**
       * GET /api/v1/stats/summary
       * Get summary statistics
       */
      .get("/summary", async (context) => {
        try {
          // Mock summary statistics
          return {
            success: true,
            data: {
              total_transactions_today: 45,
              total_volume_today: 125000,
              success_rate_today: 96.7,
              active_wallets_today: 32,
              average_transaction_amount: 2777.78,
              top_crypto_asset: "ADA",
              pool_utilization: 68.5
            },
            message: "Summary statistics retrieved successfully"
          };
        } catch (error) {
          console.error("Get summary stats failed:", error);
          return {
            success: false,
            error: {
              code: 500,
              message: "Failed to retrieve summary statistics",
              timestamp: new Date().toISOString()
            }
          };
        }
      }, {
        detail: {
          summary: "Get Summary Statistics",
          description: "Returns high-level summary statistics for dashboard display",
          tags: ["Statistics", "Dashboard"]
        }
      })

      /**
       * GET /api/v1/stats/liquidity
       * Get liquidity pool statistics
       */
      .get("/liquidity", async (context) => {
        try {
          // Mock liquidity statistics
          return {
            success: true,
            data: {
              total_liquidity_inr: 5000000,
              available_liquidity_inr: 3400000,
              reserved_liquidity_inr: 600000,
              utilization_rate: 68.0,
              assets: {
                ADA: {
                  balance: 100000,
                  reserved: 15000,
                  available: 85000,
                  value_inr: 3550000
                },
                USDC: {
                  balance: 60000,
                  reserved: 8000,
                  available: 52000,
                  value_inr: 4992000
                },
                USDT: {
                  balance: 60000,
                  reserved: 7500,
                  available: 52500,
                  value_inr: 4989000
                }
              }
            },
            message: "Liquidity statistics retrieved successfully"
          };
        } catch (error) {
          console.error("Get liquidity stats failed:", error);
          return {
            success: false,
            error: {
              code: 500,
              message: "Failed to retrieve liquidity statistics",
              timestamp: new Date().toISOString()
            }
          };
        }
      }, {
        detail: {
          summary: "Get Liquidity Pool Statistics",
          description: "Returns detailed liquidity pool balances and utilization metrics",
          tags: ["Statistics", "Liquidity Pool"]
        }
      })

      /**
       * GET /api/v1/stats/performance
       * Get performance statistics
       */
      .get("/performance", async (context) => {
        try {
          // Mock performance statistics
          return {
            success: true,
            data: {
              average_processing_time_ms: 2340,
              p95_processing_time_ms: 4200,
              p99_processing_time_ms: 8500,
              transactions_per_minute: 12.5,
              success_rate_24h: 96.8,
              error_rate_24h: 3.2,
              uptime_percentage: 99.95,
              blockchain_confirmation_time_avg_ms: 15000,
              upi_processing_time_avg_ms: 1800
            },
            message: "Performance statistics retrieved successfully"
          };
        } catch (error) {
          console.error("Get performance stats failed:", error);
          return {
            success: false,
            error: {
              code: 500,
              message: "Failed to retrieve performance statistics",
              timestamp: new Date().toISOString()
            }
          };
        }
      }, {
        detail: {
          summary: "Get Performance Statistics",
          description: "Returns system performance metrics and processing times",
          tags: ["Statistics", "Performance"]
        }
      })

      /**
       * GET /api/v1/stats/trends
       * Get trend analysis
       */
      .get("/trends", async (context) => {
        try {
          const { period } = context.query as { period?: string };
          const days = period === "week" ? 7 : period === "month" ? 30 : 7;

          // Mock trend data
          const trendData = [];
          for (let i = days - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            
            trendData.push({
              date: date.toISOString().split('T')[0],
              transaction_count: Math.floor(Math.random() * 50) + 20,
              volume_inr: Math.floor(Math.random() * 200000) + 50000,
              success_rate: Math.random() * 5 + 95, // 95-100%
              unique_wallets: Math.floor(Math.random() * 30) + 15
            });
          }

          return {
            success: true,
            data: {
              period: `${days}_days`,
              trends: trendData,
              growth_metrics: {
                transaction_growth_percent: 15.2,
                volume_growth_percent: 23.8,
                wallet_growth_percent: 8.7
              }
            },
            message: "Trend analysis retrieved successfully"
          };
        } catch (error) {
          console.error("Get trends failed:", error);
          return {
            success: false,
            error: {
              code: 500,
              message: "Failed to retrieve trend analysis",
              timestamp: new Date().toISOString()
            }
          };
        }
      }, {
        query: t.Object({
          period: t.Optional(t.String())
        }),
        detail: {
          summary: "Get Trend Analysis",
          description: "Returns historical trends and growth metrics for business intelligence",
          tags: ["Statistics", "Trends", "Analytics"]
        }
      })
  );
};
