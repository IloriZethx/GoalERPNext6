import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, MapPin, Calendar, DollarSign } from "lucide-react";
import type { Project } from "@shared/schema";

export default function Projects() {
  const { t, language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: projects, isLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const getStatusBadgeVariant = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      planning: "outline",
      active: "default",
      on_hold: "secondary",
      completed: "secondary",
      cancelled: "destructive",
    };
    return variants[status] || "default";
  };

  const filteredProjects = projects?.filter(project => {
    const name = language === "ar" ? (project.nameAr || project.name) : project.name;
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{t("projects.title")}</h2>
          <p className="text-muted-foreground mt-2">
            {t("common.total")}: {filteredProjects?.length || 0}
          </p>
        </div>
        <Button data-testid="button-add-project">
          <Plus className="h-4 w-4 me-2" />
          {t("projects.addProject")}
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
          data-testid="input-search-projects"
        />
      </div>

      {/* Projects Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2 mt-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))
        ) : filteredProjects && filteredProjects.length > 0 ? (
          filteredProjects.map((project) => (
            <Card
              key={project.id}
              className="hover-elevate cursor-pointer"
              data-testid={`project-card-${project.id}`}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg">
                    {language === "ar" ? (project.nameAr || project.name) : project.name}
                  </CardTitle>
                  <Badge variant={getStatusBadgeVariant(project.status)}>
                    {t(`projects.statuses.${project.status}`)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span className="truncate">{project.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(project.startDate).toLocaleDateString(language)}</span>
                </div>
                {project.budget && (
                  <div className="flex items-center gap-2 text-sm">
                    <DollarSign className="h-4 w-4 text-green-600" />
                    <span className="font-semibold">
                      {parseFloat(project.budget).toLocaleString()} {language === "ar" ? "ر.س" : "SAR"}
                    </span>
                  </div>
                )}
                <div className="pt-2 border-t">
                  <p className="text-sm">
                    <span className="font-medium">{t("projects.clientName")}:</span>{" "}
                    {project.clientName}
                  </p>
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
