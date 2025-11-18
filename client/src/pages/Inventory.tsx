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
import { Plus, Search, Package, Warehouse as WarehouseIcon } from "lucide-react";
import type { Item, Warehouse } from "@shared/schema";

export default function Inventory() {
  const { t, language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: items, isLoading: itemsLoading } = useQuery<Item[]>({
    queryKey: ["/api/items"],
  });

  const { data: warehouses, isLoading: warehousesLoading } = useQuery<Warehouse[]>({
    queryKey: ["/api/warehouses"],
  });

  const filteredItems = items?.filter(item => {
    const name = language === "ar" ? (item.nameAr || item.name) : item.name;
    return name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           item.sku?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      steel: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100",
      cement: "bg-stone-100 text-stone-800 dark:bg-stone-800 dark:text-stone-100",
      sand: "bg-amber-100 text-amber-800 dark:bg-amber-800 dark:text-amber-100",
      gravel: "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100",
      concrete: "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100",
      other: "bg-purple-100 text-purple-800 dark:bg-purple-800 dark:text-purple-100",
    };
    return colors[category] || colors.other;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{t("inventory.title")}</h2>
          <p className="text-muted-foreground mt-2">
            {t("inventory.items")} & {t("inventory.warehouses")}
          </p>
        </div>
      </div>

      <Tabs defaultValue="items" className="space-y-4">
        <TabsList>
          <TabsTrigger value="items" data-testid="tab-items">
            <Package className="h-4 w-4 me-2" />
            {t("inventory.items")}
          </TabsTrigger>
          <TabsTrigger value="warehouses" data-testid="tab-warehouses">
            <WarehouseIcon className="h-4 w-4 me-2" />
            {t("inventory.warehouses")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="items" className="space-y-4">
          {/* Search and Add */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("common.search")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="ps-10"
                data-testid="input-search-items"
              />
            </div>
            <Button data-testid="button-add-item">
              <Plus className="h-4 w-4 me-2" />
              {t("inventory.addItem")}
            </Button>
          </div>

          {/* Items Table */}
          <Card>
            <CardHeader>
              <CardTitle>{t("inventory.items")}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("inventory.itemName")}</TableHead>
                    <TableHead>{t("inventory.sku")}</TableHead>
                    <TableHead>{t("inventory.category")}</TableHead>
                    <TableHead>{t("inventory.unit")}</TableHead>
                    <TableHead className="text-end">{t("inventory.unitPrice")}</TableHead>
                    <TableHead className="text-end">{t("common.actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {itemsLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 6 }).map((_, j) => (
                          <TableCell key={j}>
                            <Skeleton className="h-5 w-full" />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : filteredItems && filteredItems.length > 0 ? (
                    filteredItems.map((item) => (
                      <TableRow key={item.id} data-testid={`item-row-${item.id}`}>
                        <TableCell className="font-medium">
                          {language === "ar" ? (item.nameAr || item.name) : item.name}
                        </TableCell>
                        <TableCell className="font-mono text-sm">{item.sku}</TableCell>
                        <TableCell>
                          <Badge className={getCategoryColor(item.category)}>
                            {t(`inventory.categories.${item.category}`)}
                          </Badge>
                        </TableCell>
                        <TableCell>{item.unit}</TableCell>
                        <TableCell className="text-end font-mono">
                          {item.unitPrice ? parseFloat(item.unitPrice).toFixed(2) : "-"}
                        </TableCell>
                        <TableCell className="text-end">
                          <Button variant="ghost" size="sm" data-testid={`button-edit-item-${item.id}`}>
                            {t("common.edit")}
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

        <TabsContent value="warehouses" className="space-y-4">
          <div className="flex justify-end">
            <Button data-testid="button-add-warehouse">
              <Plus className="h-4 w-4 me-2" />
              {t("inventory.addWarehouse")}
            </Button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {warehousesLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <Skeleton className="h-6 w-3/4" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-16 w-full" />
                  </CardContent>
                </Card>
              ))
            ) : warehouses && warehouses.length > 0 ? (
              warehouses.map((warehouse) => (
                <Card key={warehouse.id} data-testid={`warehouse-card-${warehouse.id}`}>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <WarehouseIcon className="h-5 w-5" />
                      {language === "ar" ? (warehouse.nameAr || warehouse.name) : warehouse.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{warehouse.location}</p>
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
