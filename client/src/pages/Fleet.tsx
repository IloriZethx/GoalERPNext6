import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, Truck as TruckIcon, MapPin } from "lucide-react";
import type { Truck } from "@shared/schema";

export default function Fleet() {
  const { t, language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: trucks, isLoading } = useQuery<Truck[]>({
    queryKey: ["/api/trucks"],
  });

  const getStatusBadgeVariant = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      available: "default",
      in_use: "secondary",
      maintenance: "outline",
      offline: "destructive",
    };
    return variants[status] || "default";
  };

  const filteredTrucks = trucks?.filter(truck =>
    truck.plateNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{t("fleet.title")}</h2>
          <p className="text-muted-foreground mt-2">
            {t("common.total")}: {filteredTrucks?.length || 0} {t("fleet.trucks")}
          </p>
        </div>
        <Button data-testid="button-add-truck">
          <Plus className="h-4 w-4 me-2" />
          {t("fleet.addTruck")}
        </Button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={t("common.search")}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="ps-10"
          data-testid="input-search-trucks"
        />
      </div>

      {/* GPS Tracking Card */}
      <Card data-testid="card-gps-tracking">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            {t("fleet.gpsTracking")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="aspect-video bg-muted rounded-md flex items-center justify-center">
            <p className="text-muted-foreground">{t("fleet.gpsTracking")} - Coming Soon</p>
          </div>
        </CardContent>
      </Card>

      {/* Trucks Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-24 w-full" />
              </CardContent>
            </Card>
          ))
        ) : filteredTrucks && filteredTrucks.length > 0 ? (
          filteredTrucks.map((truck) => (
            <Card
              key={truck.id}
              className="hover-elevate"
              data-testid={`truck-card-${truck.id}`}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <TruckIcon className="h-5 w-5" />
                    {truck.plateNumber}
                  </CardTitle>
                  <Badge variant={getStatusBadgeVariant(truck.status)}>
                    {t(`fleet.statuses.${truck.status}`)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t("fleet.capacity")}:</span>
                  <span className="font-mono">{parseFloat(truck.capacity).toFixed(2)} m³</span>
                </div>
                {truck.lastMaintenanceDate && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t("fleet.lastMaintenance")}:</span>
                    <span>{new Date(truck.lastMaintenanceDate).toLocaleDateString(language)}</span>
                  </div>
                )}
                {truck.nextMaintenanceDate && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t("fleet.nextMaintenance")}:</span>
                    <span>{new Date(truck.nextMaintenanceDate).toLocaleDateString(language)}</span>
                  </div>
                )}
                <div className="pt-2 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    data-testid={`button-track-${truck.id}`}
                  >
                    <MapPin className="h-4 w-4 me-2" />
                    {t("fleet.gpsTracking")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="col-span-full">
            <CardContent className="py-12 text-center text-muted-foreground">
              {t("common.noData")}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
