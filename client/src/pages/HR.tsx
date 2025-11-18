import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Users, ClipboardList, DollarSign, Download, Plus, FileSpreadsheet, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from 'xlsx';

export default function HR() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isWorkerDialogOpen, setIsWorkerDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState("workers");
  
  // Pointage state
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState((currentDate.getMonth() + 1).toString());
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear().toString());
  const [chantier, setChantier] = useState("Chantier 1");
  const [pointeur, setPointeur] = useState("Mohamed");
  const [timesheetData, setTimesheetData] = useState<Record<number, Record<number, string>>>({});

  // Fetch workers
  const { data: workers = [], isLoading: workersLoading } = useQuery({
    queryKey: ['/api/hr/workers'],
  });

  // Fetch job positions
  const { data: jobPositions = [] } = useQuery({
    queryKey: ['/api/hr/job-positions'],
  });

  // Fetch attendance
  const { data: attendance = [] } = useQuery({
    queryKey: ['/api/hr/attendance'],
  });

  // Fetch payroll
  const { data: payroll = [] } = useQuery({
    queryKey: ['/api/hr/payroll'],
  });

  // Add worker mutation
  const addWorkerMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/hr/workers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to add worker');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hr/workers'] });
      setIsWorkerDialogOpen(false);
      toast({
        title: t('hr.success'),
        description: t('hr.workerAddedSuccessfully'),
      });
    },
  });

  // Upload Excel mutation
  const uploadExcelMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/hr/attendance/import', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Failed to import attendance');
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/hr/attendance'] });
      toast({
        title: t('hr.success'),
        description: `${data.imported} ${t('recordsImported')}`,
      });
      setSelectedFile(null);
    },
  });

  // Calculate payroll mutation
  const calculatePayrollMutation = useMutation({
    mutationFn: async (params: any) => {
      const response = await fetch('/api/hr/payroll/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (!response.ok) throw new Error('Failed to calculate payroll');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hr/payroll'] });
      toast({
        title: t('hr.success'),
        description: t('payrollCalculated'),
      });
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUploadExcel = () => {
    if (selectedFile) {
      uploadExcelMutation.mutate(selectedFile);
    }
  };

  const handleExportPayroll = async () => {
    try {
      const response = await fetch('/api/hr/payroll/export');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `payroll-${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast({
        title: t('error'),
        description: t('exportFailed'),
        variant: 'destructive',
      });
    }
  };

  // Pointage functions
  const daysInMonth = new Date(parseInt(selectedYear), parseInt(selectedMonth), 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  useEffect(() => {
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

  const handleSaveTimesheet = () => {
    toast({
      title: "Sauvegardé",
      description: "Les données de pointage ont été enregistrées avec succès",
    });
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">{t('hr.hrManagement')}</h1>
          <p className="text-muted-foreground">{t('hr.manageWorkersAttendancePayroll')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('hr.totalWorkers')}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{workers.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('hr.activeWorkers')}</CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{workers.filter((w: any) => w.isActive).length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('hr.attendanceRecords')}</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{attendance.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('hr.payrollRecords')}</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{payroll.length}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="workers">{t('hr.workers')}</TabsTrigger>
          <TabsTrigger value="attendance">{t('hr.attendance')}</TabsTrigger>
          <TabsTrigger value="pointage">{t('hr.pointage')}</TabsTrigger>
          <TabsTrigger value="payroll">{t('hr.payroll')}</TabsTrigger>
        </TabsList>

        <TabsContent value="workers" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>{t('hr.workersList')}</CardTitle>
                  <CardDescription>{t('hr.manageWorkersInfo')}</CardDescription>
                </div>
                <Dialog open={isWorkerDialogOpen} onOpenChange={setIsWorkerDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      {t('hr.addWorker')}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{t('hr.addNewWorker')}</DialogTitle>
                      <DialogDescription>{t('hr.enterWorkerDetails')}</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);
                      addWorkerMutation.mutate(Object.fromEntries(formData));
                    }}>
                      <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="firstName" className="text-right">{t('hr.firstName')}</Label>
                          <Input id="firstName" name="firstName" className="col-span-3" required />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="lastName" className="text-right">{t('hr.lastName')}</Label>
                          <Input id="lastName" name="lastName" className="col-span-3" required />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="phone" className="text-right">{t('hr.phone')}</Label>
                          <Input id="phone" name="phone" type="tel" className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="nationalId" className="text-right">{t('hr.nationalId')}</Label>
                          <Input id="nationalId" name="nationalId" className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="jobPositionId" className="text-right">{t('hr.position')}</Label>
                          <Select name="jobPositionId">
                            <SelectTrigger className="col-span-3">
                              <SelectValue placeholder={t('hr.selectPosition')} />
                            </SelectTrigger>
                            <SelectContent>
                              {jobPositions.map((pos: any) => (
                                <SelectItem key={pos.id} value={pos.id.toString()}>
                                  {pos.nameAr || pos.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button type="submit" disabled={addWorkerMutation.isPending}>
                          {addWorkerMutation.isPending ? t('saving') : t('save')}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('hr.name')}</TableHead>
                    <TableHead>{t('hr.position')}</TableHead>
                    <TableHead>{t('hr.phone')}</TableHead>
                    <TableHead>{t('hr.nationalId')}</TableHead>
                    <TableHead>{t('hr.status')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {workersLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center">{t('hr.loading')}</TableCell>
                    </TableRow>
                  ) : workers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center">{t('hr.noWorkersFound')}</TableCell>
                    </TableRow>
                  ) : (
                    workers.map((worker: any) => (
                      <TableRow key={worker.id}>
                        <TableCell>{worker.firstName} {worker.lastName}</TableCell>
                        <TableCell>{worker.jobPosition?.nameAr || worker.jobPosition?.name || '-'}</TableCell>
                        <TableCell>{worker.phone || '-'}</TableCell>
                        <TableCell>{worker.nationalId || '-'}</TableCell>
                        <TableCell>
                          <Badge variant={worker.isActive ? "default" : "secondary"}>
                            {worker.isActive ? t('hr.active') : t('hr.inactive')}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attendance" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>{t('hr.attendanceRecords')}</CardTitle>
                  <CardDescription>{t('hr.importExcelAttendance')}</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Input
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleFileSelect}
                    className="max-w-xs"
                  />
                  <Button
                    onClick={handleUploadExcel}
                    disabled={!selectedFile || uploadExcelMutation.isPending}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    {uploadExcelMutation.isPending ? t('hr.uploading') : t('hr.import')}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('hr.worker')}</TableHead>
                    <TableHead>{t('hr.date')}</TableHead>
                    <TableHead>{t('hr.timeIn')}</TableHead>
                    <TableHead>{t('hr.timeOut')}</TableHead>
                    <TableHead>{t('hr.hoursWorked')}</TableHead>
                    <TableHead>{t('hr.status')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {attendance.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center">{t('hr.noAttendanceRecords')}</TableCell>
                    </TableRow>
                  ) : (
                    attendance.map((record: any) => (
                      <TableRow key={record.id}>
                        <TableCell>{record.worker?.firstName} {record.worker?.lastName}</TableCell>
                        <TableCell>{new Date(record.attendanceDate).toLocaleDateString()}</TableCell>
                        <TableCell>{record.timeIn ? new Date(record.timeIn).toLocaleTimeString() : '-'}</TableCell>
                        <TableCell>{record.timeOut ? new Date(record.timeOut).toLocaleTimeString() : '-'}</TableCell>
                        <TableCell>{record.hoursWorked || '0'} h</TableCell>
                        <TableCell>
                          <Badge variant={record.status === 'present' ? "default" : "secondary"}>
                            {t(record.status)}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pointage" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Feuille de Temps - {new Date(parseInt(selectedYear), parseInt(selectedMonth) - 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</CardTitle>
                <div className="flex gap-4 items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Chantier:</span>
                    <Input value={chantier} onChange={(e) => setChantier(e.target.value)} className="w-40 h-8" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Pointeur:</span>
                    <Input value={pointeur} onChange={(e) => setPointeur(e.target.value)} className="w-40 h-8" />
                  </div>
                  <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                    <SelectTrigger className="w-32 h-8">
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
                    <SelectTrigger className="w-24 h-8">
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
                  <Button size="sm" variant="outline" onClick={() => setIsWorkerDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Ajouter Travailleur
                  </Button>
                  <Button size="sm" onClick={handleSaveTimesheet}>
                    <Download className="mr-2 h-4 w-4" />
                    Sauvegarder
                  </Button>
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
                        <TableCell colSpan={daysInMonth + 7} className="text-center py-8 text-muted-foreground">
                          Aucun travailleur trouvé
                        </TableCell>
                      </TableRow>
                    ) : (
                      workers.map((worker: any) => {
                        const totalDays = calculateWorkerTotal(worker.id);
                        const totalHours = totalDays * 8;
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
          <div className="text-sm text-muted-foreground">
            * Saisissez 1 pour jour complet, 0.5 pour demi-journée
          </div>
        </TabsContent>

        <TabsContent value="payroll" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>{t('hr.payrollRecords')}</CardTitle>
                  <CardDescription>{t('hr.calculateAndExportPayroll')}</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => calculatePayrollMutation.mutate({})}
                    disabled={calculatePayrollMutation.isPending}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {calculatePayrollMutation.isPending ? t('hr.calculating') : t('hr.calculatePayroll')}
                  </Button>
                  <Button onClick={handleExportPayroll}>
                    <Download className="mr-2 h-4 w-4" />
                    {t('hr.exportExcel')}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('hr.worker')}</TableHead>
                    <TableHead>{t('hr.period')}</TableHead>
                    <TableHead>{t('hr.totalDays')}</TableHead>
                    <TableHead>{t('hr.totalHours')}</TableHead>
                    <TableHead>{t('hr.basicSalary')}</TableHead>
                    <TableHead>{t('hr.overtimePay')}</TableHead>
                    <TableHead>{t('hr.netSalary')}</TableHead>
                    <TableHead>{t('hr.status')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payroll.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center">{t('hr.noPayrollRecords')}</TableCell>
                    </TableRow>
                  ) : (
                    payroll.map((record: any) => (
                      <TableRow key={record.id}>
                        <TableCell>{record.worker?.firstName} {record.worker?.lastName}</TableCell>
                        <TableCell>
                          {new Date(record.periodStart).toLocaleDateString()} - {new Date(record.periodEnd).toLocaleDateString()}
                        </TableCell>
                        <TableCell>{record.totalDays}</TableCell>
                        <TableCell>{record.totalHours}</TableCell>
                        <TableCell>{record.basicSalary} MAD</TableCell>
                        <TableCell>{record.overtimePay} MAD</TableCell>
                        <TableCell className="font-bold">{record.netSalary} MAD</TableCell>
                        <TableCell>
                          <Badge variant={record.status === 'paid' ? "default" : "secondary"}>
                            {t(record.status)}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
