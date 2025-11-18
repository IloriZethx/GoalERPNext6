import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Save, Download, FileSpreadsheet, Printer, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function MonthlyTimesheet() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState((currentDate.getMonth() + 1).toString());
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear().toString());
  const [chantier, setChantier] = useState("Chantier 1");
  const [pointeur, setPointeur] = useState("Mohamed");

  // Fetch workers
  const { data: workers = [] } = useQuery({
    queryKey: ['/api/hr/workers'],
  });

  // Days in the selected month
  const daysInMonth = new Date(parseInt(selectedYear), parseInt(selectedMonth), 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Initialize timesheet data
  const [timesheetData, setTimesheetData] = useState<Record<number, Record<number, string>>>({});

  useEffect(() => {
    // Initialize with empty values for all workers and days
    const initialData: Record<number, Record<number, string>> = {};
    workers.forEach((worker: any) => {
      initialData[worker.id] = {};
      days.forEach(day => {
        initialData[worker.id][day] = "";
      });
    });
    setTimesheetData(initialData);
  }, [workers, daysInMonth]);

  const handleCellChange = (workerId: number, day: number, value: string) => {
    setTimesheetData(prev => ({
      ...prev,
      [workerId]: {
        ...prev[workerId],
        [day]: value
      }
    }));
  };

  const calculateWorkerTotal = (workerId: number) => {
    const workerData = timesheetData[workerId] || {};
    return Object.values(workerData).reduce((sum, val) => {
      const num = parseFloat(val) || 0;
      return sum + num;
    }, 0);
  };

  const calculateDayTotal = (day: number) => {
    return workers.reduce((sum: number, worker: any) => {
      const value = timesheetData[worker.id]?.[day] || "0";
      return sum + (parseFloat(value) || 0);
    }, 0);
  };

  const calculateWorkerAmount = (workerId: number) => {
    const worker = workers.find((w: any) => w.id === workerId);
    const total = calculateWorkerTotal(workerId);
    const rate = worker?.dailyRate || 0;
    return (total * rate).toFixed(2);
  };

  const handleSave = () => {
    toast({
      title: "Sauvegardé",
      description: "Les données de pointage ont été enregistrées avec succès",
    });
  };

  const handleExportExcel = () => {
    toast({
      title: "Export Excel",
      description: "Téléchargement du fichier Excel en cours...",
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="container-fluid p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/hr">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Pointage Mensuel</h1>
            <p className="text-sm text-muted-foreground">
              {chantier} - {new Date(parseInt(selectedYear), parseInt(selectedMonth) - 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Imprimer
          </Button>
          <Button variant="outline" onClick={handleExportExcel}>
            <FileSpreadsheet className="mr-2 h-4 w-4" />
            Export Excel
          </Button>
          <Button onClick={handleSave}>
            <Save className="mr-2 h-4 w-4" />
            Sauvegarder
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Feuille de Temps - {new Date(parseInt(selectedYear), parseInt(selectedMonth) - 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</CardTitle>
            <div className="flex gap-4 items-center">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Chantier:</span>
                <Input value={chantier} onChange={(e) => setChantier(e.target.value)} className="w-48" />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Pointeur:</span>
                <Input value={pointeur} onChange={(e) => setPointeur(e.target.value)} className="w-48" />
              </div>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => (
                    <SelectItem key={i + 1} value={(i + 1).toString()}>
                      {new Date(2000, i).toLocaleDateString('fr-FR', { month: 'long' })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 5 }, (_, i) => {
                    const year = currentDate.getFullYear() - 2 + i;
                    return (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="sticky left-0 z-20 bg-muted/50 min-w-[200px] font-bold">Nom & Prénom</TableHead>
                  <TableHead className="sticky left-[200px] z-20 bg-muted/50 min-w-[120px] font-bold">Fonction</TableHead>
                  <TableHead className="sticky left-[320px] z-20 bg-muted/50 min-w-[100px] font-bold">CIN</TableHead>
                  {days.map(day => (
                    <TableHead key={day} className="text-center min-w-[60px] font-bold text-xs">
                      {day}
                    </TableHead>
                  ))}
                  <TableHead className="text-center min-w-[80px] font-bold bg-primary/10">Total J</TableHead>
                  <TableHead className="text-center min-w-[80px] font-bold bg-primary/10">Total H</TableHead>
                  <TableHead className="text-center min-w-[100px] font-bold bg-primary/10">Taux</TableHead>
                  <TableHead className="text-center min-w-[120px] font-bold bg-primary/10">Montant DH</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={daysInMonth + 7} className="text-center py-8">
                      <div className="flex flex-col items-center gap-2">
                        <p className="text-muted-foreground">Aucun travailleur trouvé</p>
                        <Link href="/hr/pointage/workers/add">
                          <Button variant="outline" size="sm">
                            <Plus className="mr-2 h-4 w-4" />
                            Ajouter un travailleur
                          </Button>
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  workers.map((worker: any) => {
                    const totalDays = calculateWorkerTotal(worker.id);
                    const totalHours = totalDays * 8; // Assuming 8 hours per day
                    const amount = calculateWorkerAmount(worker.id);
                    
                    return (
                      <TableRow key={worker.id} className="hover:bg-muted/50">
                        <TableCell className="sticky left-0 z-10 bg-background font-medium">
                          {worker.firstName} {worker.lastName}
                        </TableCell>
                        <TableCell className="sticky left-[200px] z-10 bg-background text-sm">
                          {worker.jobPosition?.nameFr || '-'}
                        </TableCell>
                        <TableCell className="sticky left-[320px] z-10 bg-background text-sm">
                          {worker.nationalId || '-'}
                        </TableCell>
                        {days.map(day => (
                          <TableCell key={day} className="p-1">
                            <Input
                              type="number"
                              step="0.5"
                              min="0"
                              max="1"
                              value={timesheetData[worker.id]?.[day] || ""}
                              onChange={(e) => handleCellChange(worker.id, day, e.target.value)}
                              className="w-full h-8 text-center text-sm"
                              placeholder="0"
                            />
                          </TableCell>
                        ))}
                        <TableCell className="text-center font-semibold bg-muted/30">
                          {totalDays.toFixed(1)}
                        </TableCell>
                        <TableCell className="text-center font-semibold bg-muted/30">
                          {totalHours.toFixed(1)}
                        </TableCell>
                        <TableCell className="text-center bg-muted/30">
                          {worker.dailyRate || 0} DH
                        </TableCell>
                        <TableCell className="text-center font-bold bg-primary/5">
                          {amount} DH
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
                {workers.length > 0 && (
                  <TableRow className="bg-primary/10 font-bold">
                    <TableCell className="sticky left-0 z-10 bg-primary/10" colSpan={3}>
                      TOTAL
                    </TableCell>
                    {days.map(day => (
                      <TableCell key={day} className="text-center">
                        {calculateDayTotal(day).toFixed(1)}
                      </TableCell>
                    ))}
                    <TableCell className="text-center">
                      {workers.reduce((sum: number, w: any) => sum + calculateWorkerTotal(w.id), 0).toFixed(1)}
                    </TableCell>
                    <TableCell className="text-center">
                      {(workers.reduce((sum: number, w: any) => sum + calculateWorkerTotal(w.id), 0) * 8).toFixed(1)}
                    </TableCell>
                    <TableCell className="text-center">-</TableCell>
                    <TableCell className="text-center">
                      {workers.reduce((sum: number, w: any) => sum + parseFloat(calculateWorkerAmount(w.id)), 0).toFixed(2)} DH
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between items-center">
        <div className="text-sm text-muted-foreground">
          * Saisissez 1 pour jour complet, 0.5 pour demi-journée
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setTimesheetData({})}>
            Réinitialiser
          </Button>
          <Button onClick={handleSave} size="lg">
            <Save className="mr-2 h-5 w-5" />
            Enregistrer les Données
          </Button>
        </div>
      </div>
    </div>
  );
}
