import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, ListTodo, DollarSign, Package } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { t } = useLanguage();

  // Fetch dashboard stats
  const { data: stats, isLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const statCards = [
    {
      title: t("dashboard.activeProjects"),
      value: stats?.activeProjects || 0,
      icon: Building2,
      color: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-950",
      testId: "stat-active-projects",
    },
    {
      title: t("dashboard.pendingTasks"),
      value: stats?.pendingTasks || 0,
      icon: ListTodo,
      color: "text-amber-600",
      bgColor: "bg-amber-50 dark:bg-amber-950",
      testId: "stat-pending-tasks",
    },
    {
      title: t("dashboard.budgetStatus"),
      value: stats?.budgetUtilization ? `${stats.budgetUtilization}%` : "0%",
      icon: DollarSign,
      color: "text-green-600",
      bgColor: "bg-green-50 dark:bg-green-950",
      testId: "stat-budget",
    },
    {
      title: t("dashboard.materialConsumption"),
      value: stats?.materialConsumption || 0,
      icon: Package,
      color: "text-purple-600",
      bgColor: "bg-purple-50 dark:bg-purple-950",
      testId: "stat-consumption",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-bold tracking-tight">{t("dashboard.title")}</h2>
        <p className="text-muted-foreground mt-2">
          {t("dashboard.welcome")} {t("dashboard.overview")}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <Card key={card.testId} data-testid={card.testId}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {card.title}
              </CardTitle>
              <div className={`rounded-md p-2 ${card.bgColor}`}>
                <card.icon className={`h-4 w-4 ${card.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold">{card.value}</div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity Section */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4" data-testid="card-recent-activity">
          <CardHeader>
            <CardTitle>{t("dashboard.recentActivity")}</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {stats?.recentActivity?.length > 0 ? (
                  stats.recentActivity.map((activity: any, i: number) => (
                    <div
                      key={i}
                      className="flex items-center gap-4 rounded-lg border p-3"
                      data-testid={`activity-${i}`}
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium">{activity.description}</p>
                        <p className="text-xs text-muted-foreground">{activity.time}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-8">
                    {t("common.noData")}
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-3" data-testid="card-quick-stats">
          <CardHeader>
            <CardTitle>{t("dashboard.overview")}</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">{t("projects.statuses.active")}</span>
                  <span className="font-semibold">{stats?.activeProjects || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">{t("concrete.orders")}</span>
                  <span className="font-semibold">{stats?.concreteOrders || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">{t("fleet.trucks")}</span>
                  <span className="font-semibold">{stats?.availableTrucks || 0}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
