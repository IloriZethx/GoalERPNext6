import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Search, Package, Truck as TruckIcon, CheckCircle } from "lucide-react";
import type { ConcreteOrder, Dispatch } from "@shared/schema";

export default function Concrete() {
  const { t, language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: orders, isLoading: ordersLoading } = useQuery<ConcreteOrder[]>({
    queryKey: ["/api/concrete-orders"],
  });

  const { data: dispatches, isLoading: dispatchesLoading } = useQuery<Dispatch[]>({
    queryKey: ["/api/dispatches"],
  });

  const getOrderStatusBadgeVariant = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      pending: "outline",
      batched: "secondary",
      dispatched: "default",
      delivered: "secondary",
      cancelled: "destructive",
    };
    return variants[status] || "default";
  };

  const getDispatchStatusBadgeVariant = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      assigned: "outline",
      en_route: "default",
      arrived: "default",
      delivered: "secondary",
      cancelled: "destructive",
    };
    return variants[status] || "default";
  };

  const filteredOrders = orders?.filter(order =>
    order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{t("concrete.title")}</h2>
          <p className="text-muted-foreground mt-2">
            {t("concrete.orders")} & {t("concrete.dispatches")}
          </p>
        </div>
      </div>

      <Tabs defaultValue="orders" className="space-y-4">
        <TabsList>
          <TabsTrigger value="orders" data-testid="tab-concrete-orders">
            <Package className="h-4 w-4 me-2" />
            {t("concrete.orders")}
          </TabsTrigger>
          <TabsTrigger value="dispatches" data-testid="tab-dispatches">
            <TruckIcon className="h-4 w-4 me-2" />
            {t("concrete.dispatches")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="space-y-4">
          {/* Search and Add */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("common.search")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="ps-10"
                data-testid="input-search-orders"
              />
            </div>
            <Button data-testid="button-add-concrete-order">
              <Plus className="h-4 w-4 me-2" />
              {t("concrete.addOrder")}
            </Button>
          </div>

          {/* Orders Table */}
          <Card>
            <CardHeader>
              <CardTitle>{t("concrete.orders")}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("concrete.orderNumber")}</TableHead>
                    <TableHead>{t("concrete.mixType")}</TableHead>
                    <TableHead className="text-end">{t("concrete.requestedM3")}</TableHead>
                    <TableHead>{t("concrete.deliveryWindow")}</TableHead>
                    <TableHead>{t("concrete.status")}</TableHead>
                    <TableHead className="text-end">{t("common.actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ordersLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 6 }).map((_, j) => (
                          <TableCell key={j}>
                            <Skeleton className="h-5 w-full" />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : filteredOrders && filteredOrders.length > 0 ? (
                    filteredOrders.map((order) => (
                      <TableRow key={order.id} data-testid={`concrete-order-row-${order.id}`}>
                        <TableCell className="font-mono">{order.orderNumber}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{order.mixType}</Badge>
                        </TableCell>
                        <TableCell className="text-end font-mono">
                          {parseFloat(order.requestedM3).toFixed(2)} m³
                        </TableCell>
                        <TableCell className="text-sm">
                          {new Date(order.deliveryWindowStart).toLocaleString(language, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </TableCell>
                        <TableCell>
                          <Badge variant={getOrderStatusBadgeVariant(order.status)}>
                            {t(`concrete.statuses.${order.status}`)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            data-testid={`button-dispatch-${order.id}`}
                            disabled={order.status !== "pending"}
                          >
                            {t("concrete.assignTruck")}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        {t("common.noData")}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="dispatches" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {dispatchesLoading ? (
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
            ) : dispatches && dispatches.length > 0 ? (
              dispatches.map((dispatch) => (
                <Card key={dispatch.id} className="hover-elevate" data-testid={`dispatch-card-${dispatch.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <TruckIcon className="h-5 w-5" />
                        {t("concrete.dispatches")} #{dispatch.id}
                      </CardTitle>
                      <Badge variant={getDispatchStatusBadgeVariant(dispatch.status)}>
                        {t(`concrete.dispatchStatuses.${dispatch.status}`)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{t("concrete.eta")}:</span>
                      <span className="font-medium">
                        {dispatch.eta ? new Date(dispatch.eta).toLocaleTimeString(language) : "-"}
                      </span>
                    </div>
                    {dispatch.deliveredQty && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{t("concrete.deliveredQty")}:</span>
                        <span className="font-mono">{parseFloat(dispatch.deliveredQty).toFixed(2)} m³</span>
                      </div>
                    )}
                    {dispatch.status === "delivered" && dispatch.podPhoto && (
                      <div className="pt-2 flex items-center gap-2 text-sm text-green-600">
                        <CheckCircle className="h-4 w-4" />
                        <span>{t("concrete.pod")}</span>
                      </div>
                    )}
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
        </TabsContent>
      </Tabs>
    </div>
  );
}
