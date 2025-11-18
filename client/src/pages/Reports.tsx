import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart3,
  TrendingUp,
  Package,
  FileText,
  Download,
} from "lucide-react";

export default function Reports() {
  const { t } = useLanguage();

  const { data: reports, isLoading } = useQuery({
    queryKey: ["/api/reports"],
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{t("reports.title")}</h2>
          <p className="text-muted-foreground mt-2">
            {t("dashboard.overview")} & {t("reports.title")}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" data-testid="button-export-pdf">
            <Download className="h-4 w-4 me-2" />
            {t("reports.exportPDF")}
          </Button>
          <Button variant="outline" data-testid="button-export-excel">
            <Download className="h-4 w-4 me-2" />
            {t("reports.exportExcel")}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="material" className="space-y-4">
        <TabsList>
          <TabsTrigger value="material" data-testid="tab-material">
            <Package className="h-4 w-4 me-2" />
            {t("reports.materialConsumption")}
          </TabsTrigger>
          <TabsTrigger value="costs" data-testid="tab-costs">
            <BarChart3 className="h-4 w-4 me-2" />
            {t("reports.projectCosts")}
          </TabsTrigger>
          <TabsTrigger value="budget" data-testid="tab-budget">
            <TrendingUp className="h-4 w-4 me-2" />
            {t("reports.budgetVsActual")}
          </TabsTrigger>
          <TabsTrigger value="fleet" data-testid="tab-fleet-report">
            <FileText className="h-4 w-4 me-2" />
            {t("reports.fleetUtilization")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="material" className="space-y-4">
          <Card data-testid="card-material-consumption">
            <CardHeader>
              <CardTitle>{t("reports.materialConsumption")}</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-80 w-full" />
              ) : (
                <div className="h-80 flex items-center justify-center bg-muted rounded-md">
                  <p className="text-muted-foreground">
                    {t("reports.materialConsumption")} Chart - Coming Soon
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="costs" className="space-y-4">
          <Card data-testid="card-project-costs">
            <CardHeader>
              <CardTitle>{t("reports.projectCosts")}</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-80 w-full" />
              ) : (
                <div className="h-80 flex items-center justify-center bg-muted rounded-md">
                  <p className="text-muted-foreground">
                    {t("reports.projectCosts")} Chart - Coming Soon
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="budget" className="space-y-4">
          <Card data-testid="card-budget-vs-actual">
            <CardHeader>
              <CardTitle>{t("reports.budgetVsActual")}</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-80 w-full" />
              ) : (
                <div className="h-80 flex items-center justify-center bg-muted rounded-md">
                  <p className="text-muted-foreground">
                    {t("reports.budgetVsActual")} Chart - Coming Soon
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="fleet" className="space-y-4">
          <Card data-testid="card-fleet-utilization">
            <CardHeader>
              <CardTitle>{t("reports.fleetUtilization")}</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-80 w-full" />
              ) : (
                <div className="h-80 flex items-center justify-center bg-muted rounded-md">
                  <p className="text-muted-foreground">
                    {t("reports.fleetUtilization")} Chart - Coming Soon
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
