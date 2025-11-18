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
import { Plus, Search, ShoppingCart, Users } from "lucide-react";
import type { PurchaseOrder, Supplier } from "@shared/schema";

export default function Purchasing() {
  const { t, language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: purchaseOrders, isLoading: ordersLoading } = useQuery<PurchaseOrder[]>({
    queryKey: ["/api/purchase-orders"],
  });

  const { data: suppliers, isLoading: suppliersLoading } = useQuery<Supplier[]>({
    queryKey: ["/api/suppliers"],
  });

  const getStatusBadgeVariant = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      draft: "outline",
      pending: "secondary",
      approved: "default",
      received: "secondary",
      cancelled: "destructive",
    };
    return variants[status] || "default";
  };

  const filteredOrders = purchaseOrders?.filter(order =>
    order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{t("purchasing.title")}</h2>
          <p className="text-muted-foreground mt-2">
            {t("purchasing.purchaseOrders")} & {t("purchasing.suppliers")}
          </p>
        </div>
      </div>

      <Tabs defaultValue="orders" className="space-y-4">
        <TabsList>
          <TabsTrigger value="orders" data-testid="tab-purchase-orders">
            <ShoppingCart className="h-4 w-4 me-2" />
            {t("purchasing.purchaseOrders")}
          </TabsTrigger>
          <TabsTrigger value="suppliers" data-testid="tab-suppliers">
            <Users className="h-4 w-4 me-2" />
            {t("purchasing.suppliers")}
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
            <Button data-testid="button-add-purchase-order">
              <Plus className="h-4 w-4 me-2" />
              {t("purchasing.addPurchaseOrder")}
            </Button>
          </div>

          {/* Orders Table */}
          <Card>
            <CardHeader>
              <CardTitle>{t("purchasing.purchaseOrders")}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("purchasing.orderNumber")}</TableHead>
                    <TableHead>{t("purchasing.supplier")}</TableHead>
                    <TableHead>{t("purchasing.orderDate")}</TableHead>
                    <TableHead>{t("purchasing.expectedDate")}</TableHead>
                    <TableHead className="text-end">{t("purchasing.totalAmount")}</TableHead>
                    <TableHead>{t("purchasing.status")}</TableHead>
                    <TableHead className="text-end">{t("common.actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ordersLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 7 }).map((_, j) => (
                          <TableCell key={j}>
                            <Skeleton className="h-5 w-full" />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : filteredOrders && filteredOrders.length > 0 ? (
                    filteredOrders.map((order) => (
                      <TableRow key={order.id} data-testid={`order-row-${order.id}`}>
                        <TableCell className="font-mono">{order.orderNumber}</TableCell>
                        <TableCell>-</TableCell>
                        <TableCell>{new Date(order.orderDate).toLocaleDateString(language)}</TableCell>
                        <TableCell>
                          {order.expectedDate ? new Date(order.expectedDate).toLocaleDateString(language) : "-"}
                        </TableCell>
                        <TableCell className="text-end font-mono">
                          {order.totalAmount ? parseFloat(order.totalAmount).toLocaleString() : "-"}
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeVariant(order.status)}>
                            {t(`purchasing.statuses.${order.status}`)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-end">
                          <Button variant="ghost" size="sm" data-testid={`button-view-order-${order.id}`}>
                            {t("common.view")}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        {t("common.noData")}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="suppliers" className="space-y-4">
          <div className="flex justify-end">
            <Button data-testid="button-add-supplier">
              <Plus className="h-4 w-4 me-2" />
              {t("purchasing.addSupplier")}
            </Button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {suppliersLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <Skeleton className="h-6 w-3/4" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-16 w-full" />
                  </CardContent>
                </Card>
              ))
            ) : suppliers && suppliers.length > 0 ? (
              suppliers.map((supplier) => (
                <Card key={supplier.id} className="hover-elevate" data-testid={`supplier-card-${supplier.id}`}>
                  <CardHeader>
                    <CardTitle className="text-lg">
                      {language === "ar" ? (supplier.nameAr || supplier.name) : supplier.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {supplier.contactPerson && (
                      <p className="text-sm">
                        <span className="font-medium">{t("purchasing.contactPerson")}:</span> {supplier.contactPerson}
                      </p>
                    )}
                    <p className="text-sm">
                      <span className="font-medium">{t("purchasing.phone")}:</span> {supplier.phone}
                    </p>
                    {supplier.email && (
                      <p className="text-sm">
                        <span className="font-medium">{t("purchasing.email")}:</span> {supplier.email}
                      </p>
                    )}
                    <div className="pt-2">
                      <Badge variant={supplier.isActive ? "default" : "secondary"}>
                        {supplier.isActive ? t("fleet.statuses.available") : t("fleet.statuses.offline")}
                      </Badge>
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
        </TabsContent>
      </Tabs>
    </div>
  );
}
