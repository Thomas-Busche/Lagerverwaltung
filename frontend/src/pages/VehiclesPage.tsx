import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  FormControlLabel,
  Checkbox,
  MenuItem,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import PowerSettingsNewIcon from "@mui/icons-material/PowerSettingsNew";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import useVehiclesStore from "../store/useVehiclesStore";
import useAuthStore from "../store/useAuthStore";
import type {
  BranchDto,
  LocationDto,
  RetireStockHandling,
  ReplaceVehicleRequest,
  VehicleDto,
  CreateVehicleRequest,
  UpdateVehicleRequest,
  CloneVehicleStockRequest,
} from "../utils/api";
import { cloneVehicleStock, deleteVehicle as apiDeleteVehicle, fetchBranches, fetchLocations, fetchVehicles, replaceVehicle, retireVehicle } from "../utils/api";

const initialForm: CreateVehicleRequest = {
  licensePlate: "",
  description: "",
};

const VehiclesPage = () => {
  const {
    vehicles,
    loadVehicles,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    isLoading,
  } = useVehiclesStore();

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<CreateVehicleRequest>(initialForm);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const hasPermission = useAuthStore((state: any) => state.hasPermission);
  const user = useAuthStore((state: any) => state.user);
  // Super-admins have no branch of their own and must pick one; vehicles always belong to a branch.
  const isSuperAdmin = user?.role === "MANAGER" && user?.branchId === null;
  const [branches, setBranches] = useState<BranchDto[]>([]);
  const canCloneStock = hasPermission("stock.manage");
  const [cloneSource, setCloneSource] = useState<string>("");
  const [cloneTarget, setCloneTarget] = useState<string>("");
  const [copyQuantities, setCopyQuantities] = useState<boolean>(true);
  const [cloneMessage, setCloneMessage] = useState<string | null>(null);
  const [cloneError, setCloneError] = useState<string | null>(null);
  const [isCloning, setIsCloning] = useState(false);

  // Fahrzeugwechsel: the old vehicle hands over stock and technicians and is archived
  const [replaceTarget, setReplaceTarget] = useState<VehicleDto | null>(null);
  const [replaceForm, setReplaceForm] = useState<ReplaceVehicleRequest>({ licensePlate: "", description: "" });
  const [replaceError, setReplaceError] = useState<string | null>(null);
  const [isReplacing, setIsReplacing] = useState(false);
  const [replaceMessage, setReplaceMessage] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  // Stilllegen: archive without successor
  const [retireTarget, setRetireTarget] = useState<VehicleDto | null>(null);
  const [retireHandling, setRetireHandling] = useState<RetireStockHandling>("RETURN_TO_WAREHOUSE");
  const [retireWarehouseId, setRetireWarehouseId] = useState("");
  const [warehouses, setWarehouses] = useState<LocationDto[]>([]);
  const [retireError, setRetireError] = useState<string | null>(null);
  const [isRetiring, setIsRetiring] = useState(false);

  // Endgültig löschen: archived vehicles only, once the 10-year retention has passed
  const canDelete = hasPermission("vehicles.delete");
  const [purgeTarget, setPurgeTarget] = useState<VehicleDto | null>(null);
  const [purgeError, setPurgeError] = useState<string | null>(null);
  const [isPurging, setIsPurging] = useState(false);
  const formatDate = (value?: string | null) => (value ? new Date(value).toLocaleDateString("de-DE") : "–");
  const isPurgeable = (vehicle: VehicleDto) =>
    Boolean(vehicle.purgeableAt && new Date(vehicle.purgeableAt).getTime() <= Date.now());

  const handlePurge = async () => {
    if (!purgeTarget) return;
    setIsPurging(true);
    setPurgeError(null);
    try {
      await apiDeleteVehicle(purgeTarget.id);
      setReplaceMessage(`${purgeTarget.licensePlate} wurde mit seinen Inventurzeilen und Buchungen endgültig gelöscht.`);
      setPurgeTarget(null);
      await loadArchived();
    } catch (err: any) {
      console.error(err);
      const message = err?.response?.data?.message;
      setPurgeError(Array.isArray(message) ? message.join(", ") : message || "Fahrzeug konnte nicht gelöscht werden.");
    } finally {
      setIsPurging(false);
    }
  };
  const [archivedVehicles, setArchivedVehicles] = useState<VehicleDto[]>([]);

  useEffect(() => {
    void loadVehicles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadArchived = async () => {
    try {
      const all = await fetchVehicles(true);
      setArchivedVehicles(all.filter((vehicle) => vehicle.archivedAt));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (showArchived) void loadArchived();
  }, [showArchived]);

  const openReplace = (vehicle: VehicleDto) => {
    setReplaceTarget(vehicle);
    setReplaceForm({ licensePlate: "", description: vehicle.description });
    setReplaceError(null);
  };

  const openRetire = async (vehicle: VehicleDto) => {
    setRetireTarget(vehicle);
    setRetireHandling("RETURN_TO_WAREHOUSE");
    setRetireError(null);
    try {
      const all = await fetchLocations({ type: "WAREHOUSE" });
      const inBranch = all.filter(
        (location) => location.type === "WAREHOUSE" && (!vehicle.branchId || location.branchId === vehicle.branchId),
      );
      setWarehouses(inBranch);
      // Usually the parts go back to the Teilelager
      const preferred = inBranch.find((location) =>
        `${location.name ?? ""} ${location.code}`.toLowerCase().includes("teilelager"),
      );
      setRetireWarehouseId(preferred?.id ?? inBranch[0]?.id ?? "");
    } catch (err) {
      console.error(err);
      setWarehouses([]);
      setRetireWarehouseId("");
    }
  };

  const handleRetire = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!retireTarget) return;
    if (retireHandling === "RETURN_TO_WAREHOUSE" && !retireWarehouseId) {
      setRetireError("Bitte das Lager wählen, in das die Teile zurückgehen.");
      return;
    }
    setIsRetiring(true);
    setRetireError(null);
    try {
      const result = await retireVehicle(retireTarget.id, {
        stockHandling: retireHandling,
        ...(retireHandling === "RETURN_TO_WAREHOUSE" ? { warehouseLocationId: retireWarehouseId } : {}),
      });
      const stockText =
        retireHandling === "RETURN_TO_WAREHOUSE"
          ? `${result.returnedPositions} Positionen (${result.returnedQuantity} Stück) ins Lager zurückgebucht`
          : `${result.keptQuantity} Stück bleiben auf dem Fahrzeug`;
      setReplaceMessage(
        `${result.archived.licensePlate} wurde stillgelegt: ${stockText}, ` +
          `${result.unassignedUsers} Techniker abgemeldet, ${result.cancelledRequests} offene Anforderungen entfernt. ` +
          "Die Inventuren bleiben erhalten.",
      );
      setRetireTarget(null);
      await loadVehicles();
      if (showArchived) await loadArchived();
    } catch (err: any) {
      console.error(err);
      const message = err?.response?.data?.message;
      setRetireError(Array.isArray(message) ? message.join(", ") : message || "Fahrzeug konnte nicht stillgelegt werden.");
    } finally {
      setIsRetiring(false);
    }
  };

  const handleReplace = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!replaceTarget) return;
    const licensePlate = replaceForm.licensePlate.trim().toUpperCase();
    const description = replaceForm.description.trim();
    if (!licensePlate || !description) {
      setReplaceError("Bitte Kennzeichen und Beschreibung des neuen Fahrzeugs eingeben.");
      return;
    }
    setIsReplacing(true);
    setReplaceError(null);
    try {
      const result = await replaceVehicle(replaceTarget.id, { licensePlate, description });
      setReplaceMessage(
        `${result.archived.licensePlate} wurde durch ${result.vehicle.licensePlate} ersetzt: ` +
          `${result.movedPositions} Positionen (${result.movedQuantity} Stück) umgebucht, ` +
          `${result.reassignedUsers} Techniker umgestellt. Die Inventuren bleiben beim alten Fahrzeug.`,
      );
      setReplaceTarget(null);
      await loadVehicles();
      if (showArchived) await loadArchived();
    } catch (err: any) {
      console.error(err);
      const message = err?.response?.data?.message;
      setReplaceError(Array.isArray(message) ? message.join(", ") : message || "Fahrzeug konnte nicht ersetzt werden.");
    } finally {
      setIsReplacing(false);
    }
  };

  useEffect(() => {
    if (!isSuperAdmin) return;
    fetchBranches().then(setBranches).catch(() => {});
  }, [isSuperAdmin]);

  const sortedVehicles = useMemo(
    () =>
      [...vehicles].sort((a, b) =>
        a.licensePlate.localeCompare(b.licensePlate, "de", {
          sensitivity: "base",
        }),
      ),
    [vehicles],
  );

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setForm((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleOpenCreate = () => {
    setError(null);
    setForm({
      ...initialForm,
      branchId: isSuperAdmin && branches.length === 1 ? branches[0].id : undefined,
    });
    setEditingId(null);
    setOpen(true);
  };

  const handleOpenEdit = (id: string) => {
    const vehicle = vehicles.find((entry: any) => entry.id === id);
    if (!vehicle) return;
    setForm({
      licensePlate: vehicle.licensePlate,
      description: vehicle.description,
    });
    setEditingId(id);
    setError(null);
    setOpen(true);
  };

  const handleClose = () => {
    if (isSubmitting) return;
    setOpen(false);
    setEditingId(null);
  };

  const validate = () => {
    if (!form.licensePlate.trim()) return "Bitte Kennzeichen eingeben.";
    if (!form.description.trim()) return "Bitte Beschreibung eingeben.";
    if (!editingId && isSuperAdmin && !form.branchId) return "Bitte Niederlassung wählen.";
    return null;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError(null);

    const payloadBase = {
      licensePlate: form.licensePlate.trim().toUpperCase(),
      description: form.description.trim(),
    };

    try {
      if (editingId) {
        const updatePayload: UpdateVehicleRequest = { ...payloadBase };
        await updateVehicle(editingId, updatePayload);
      } else {
        const createPayload: CreateVehicleRequest = {
          ...payloadBase,
          ...(isSuperAdmin && form.branchId ? { branchId: form.branchId } : {}),
        };
        await addVehicle(createPayload);
      }
      setOpen(false);
      setEditingId(null);
      setForm(initialForm);
    } catch (submissionError: any) {
      console.error(submissionError);
      const message = submissionError?.response?.data?.message;
      setError(
        Array.isArray(message)
          ? message.join(", ")
          : message || "Fahrzeug konnte nicht gespeichert werden.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteVehicle(deleteTarget);
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteTarget(null);
    }
  };

  useEffect(() => {
    if (!canCloneStock) return;
    if (!cloneSource && sortedVehicles.length > 0) {
      setCloneSource(sortedVehicles[0].id);
    }
    if (!cloneTarget && sortedVehicles.length > 1) {
      setCloneTarget(sortedVehicles[1].id);
    }
  }, [canCloneStock, sortedVehicles, cloneSource, cloneTarget]);

  const handleCloneStock = async () => {
    setCloneMessage(null);
    setCloneError(null);
    if (!cloneSource || !cloneTarget) {
      setCloneError("Bitte Quell- und Zielfahrzeug wählen.");
      return;
    }
    if (cloneSource === cloneTarget) {
      setCloneError("Quell- und Zielfahrzeug dürfen nicht identisch sein.");
      return;
    }
    const payload: CloneVehicleStockRequest = {
      sourceVehicleId: cloneSource,
      targetVehicleId: cloneTarget,
      copyQuantities,
    };
    setIsCloning(true);
    try {
      const result = await cloneVehicleStock(payload);
      setCloneMessage(`Bestand geklont: ${result.cloned} Positionen${result.copyQuantities ? " (mit Mengen)" : " (nur Sollwerte)"}.`);
    } catch (err: any) {
      console.error(err);
      const message = err?.response?.data?.message;
      setCloneError(Array.isArray(message) ? message.join(", ") : message || "Klonen fehlgeschlagen.");
    } finally {
      setIsCloning(false);
    }
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Fahrzeuge
      </Typography>
      <Paper sx={{ p: 2, mb: 2, backgroundColor: "background.paper" }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs>
            <Typography variant="body2" color="text.secondary">
              Hinterlege Servicefahrzeuge, damit Bestände klar zugeordnet werden
              können.
            </Typography>
          </Grid>
          <Grid item>
            <Button variant="contained" onClick={handleOpenCreate}>
              Fahrzeug anlegen
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {canCloneStock && (
        <Paper sx={{ p: 2, mb: 2, backgroundColor: "background.paper" }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                select
                label="Quellfahrzeug"
                value={cloneSource}
                onChange={(e) => setCloneSource(e.target.value)}
                fullWidth
                size="small"
              >
                {sortedVehicles.map((v: any) => (
                  <MenuItem key={v.id} value={v.id}>
                    {v.licensePlate} - {v.description}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                select
                label="Zielfahrzeug"
                value={cloneTarget}
                onChange={(e) => setCloneTarget(e.target.value)}
                fullWidth
                size="small"
              >
                {sortedVehicles.map((v: any) => (
                  <MenuItem key={v.id} value={v.id}>
                    {v.licensePlate} - {v.description}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={copyQuantities}
                    onChange={(e) => setCopyQuantities(e.target.checked)}
                  />
                }
                label="Ist-Mengen mitkopieren"
              />
            </Grid>
            <Grid item xs={12} md={1}>
              <Button
                variant="contained"
                fullWidth
                onClick={handleCloneStock}
                disabled={isCloning || sortedVehicles.length < 2}
              >
                {isCloning ? "Kopiere..." : "Bestand klonen"}
              </Button>
            </Grid>
            {cloneMessage && (
              <Grid item xs={12}>
                <Alert severity="success">{cloneMessage}</Alert>
              </Grid>
            )}
            {cloneError && (
              <Grid item xs={12}>
                <Alert severity="error">{cloneError}</Alert>
              </Grid>
            )}
          </Grid>
        </Paper>
      )}
      {replaceMessage && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setReplaceMessage(null)}>
          {replaceMessage}
        </Alert>
      )}
      <Paper sx={{ backgroundColor: "background.paper" }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Kennzeichen</TableCell>
              <TableCell>Beschreibung</TableCell>
              <TableCell align="right">Aktionen</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedVehicles.map((vehicle: any) => (
              <TableRow key={vehicle.id} hover>
                <TableCell>{vehicle.licensePlate}</TableCell>
                <TableCell>{vehicle.description}</TableCell>
                <TableCell align="right">
                  <Tooltip title="Bearbeiten">
                    <IconButton
                      size="small"
                      onClick={() => handleOpenEdit(vehicle.id)}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  {canCloneStock && (
                    <Tooltip title="Fahrzeug ersetzen (Bestand umbuchen)">
                      <IconButton size="small" onClick={() => openReplace(vehicle)}>
                        <SwapHorizIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                  {canCloneStock && (
                    <Tooltip title="Fahrzeug stilllegen (ohne Nachfolger)">
                      <IconButton size="small" onClick={() => void openRetire(vehicle)}>
                        <PowerSettingsNewIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                  <Tooltip title="Löschen">
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => setDeleteTarget(vehicle.id)}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {sortedVehicles.length === 0 && !isLoading && (
              <TableRow>
                <TableCell colSpan={3} align="center">
                  Noch keine Fahrzeuge erfasst.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>

      <FormControlLabel
        sx={{ mt: 1 }}
        control={<Checkbox checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />}
        label="Ersetzte und stillgelegte (archivierte) Fahrzeuge anzeigen"
      />
      {showArchived && (
        <Paper sx={{ backgroundColor: "background.paper", mt: 1 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Kennzeichen</TableCell>
                <TableCell>Beschreibung</TableCell>
                <TableCell>Ersetzt durch</TableCell>
                <TableCell>Archiviert am</TableCell>
                <TableCell>Letzte Buchung/Inventur</TableCell>
                <TableCell>Löschbar ab</TableCell>
                {canDelete && <TableCell align="right">Aktionen</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {archivedVehicles.map((vehicle) => {
                const successor = [...vehicles, ...archivedVehicles].find(
                  (entry: VehicleDto) => entry.id === vehicle.replacedByVehicleId,
                );
                return (
                  <TableRow key={vehicle.id}>
                    <TableCell>{vehicle.licensePlate}</TableCell>
                    <TableCell>{vehicle.description}</TableCell>
                    <TableCell>{successor ? successor.licensePlate : vehicle.replacedByVehicleId ? "–" : "stillgelegt"}</TableCell>
                    <TableCell>{formatDate(vehicle.archivedAt)}</TableCell>
                    <TableCell>{formatDate(vehicle.lastActivityAt)}</TableCell>
                    <TableCell>{formatDate(vehicle.purgeableAt)}</TableCell>
                    {canDelete && (
                      <TableCell align="right">
                        <Tooltip
                          title={
                            isPurgeable(vehicle)
                              ? "Endgültig löschen (Aufbewahrungsfrist abgelaufen)"
                              : `Aufbewahrungsfrist läuft bis ${formatDate(vehicle.purgeableAt)}`
                          }
                        >
                          <span>
                            <IconButton
                              size="small"
                              color="error"
                              disabled={!isPurgeable(vehicle)}
                              onClick={() => {
                                setPurgeError(null);
                                setPurgeTarget(vehicle);
                              }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
              {archivedVehicles.length === 0 && (
                <TableRow>
                  <TableCell colSpan={canDelete ? 7 : 6} align="center">
                    Keine archivierten Fahrzeuge.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>
      )}

      <Dialog open={Boolean(purgeTarget)} onClose={() => !isPurging && setPurgeTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Endgültig löschen: {purgeTarget?.licensePlate}</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2">
            Die Aufbewahrungsfrist ist abgelaufen (letzte Buchung/Inventur am {formatDate(purgeTarget?.lastActivityAt)}).
            Gelöscht werden das Fahrzeug, seine Inventurzeilen und Inventur-Status sowie alle Buchungen dieses
            Fahrzeugs. Die Inventuren selbst und die Zeilen anderer Mitarbeiter bleiben. Das lässt sich nicht
            rückgängig machen.
          </Typography>
          {purgeError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {purgeError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPurgeTarget(null)} disabled={isPurging}>
            Abbrechen
          </Button>
          <Button color="error" variant="contained" onClick={() => void handlePurge()} disabled={isPurging}>
            {isPurging ? "Lösche..." : "Endgültig löschen"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(retireTarget)} onClose={() => !isRetiring && setRetireTarget(null)} fullWidth maxWidth="sm">
        <form onSubmit={handleRetire}>
          <DialogTitle>Fahrzeug stilllegen: {retireTarget?.licensePlate}</DialogTitle>
          <DialogContent dividers>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Für ein Fahrzeug, das ohne Nachfolger abgegeben wird. Es wird archiviert, nicht gelöscht: Inventuren und
              Buchungen bleiben erhalten. Der Techniker verliert die Zuordnung, Soll-Mengen werden auf 0 gesetzt und
              offene Anforderungen entfernt. Das Kennzeichen ist danach wieder frei.
            </Typography>
            <RadioGroup
              value={retireHandling}
              onChange={(e) => setRetireHandling(e.target.value as RetireStockHandling)}
            >
              <FormControlLabel
                value="RETURN_TO_WAREHOUSE"
                control={<Radio />}
                label="Teile ins Lager zurückbuchen"
              />
              {retireHandling === "RETURN_TO_WAREHOUSE" && (
                <TextField
                  select
                  label="Lager"
                  value={retireWarehouseId}
                  onChange={(e) => setRetireWarehouseId(e.target.value)}
                  size="small"
                  sx={{ ml: 4, mb: 1, maxWidth: 360 }}
                  helperText="Jeder Artikel geht auf seinen Lagerplatz, wenn der in diesem Lager liegt, sonst ins Lager selbst."
                >
                  {warehouses.map((location) => (
                    <MenuItem key={location.id} value={location.id}>
                      {location.name ? `${location.name} (${location.code})` : location.code}
                    </MenuItem>
                  ))}
                </TextField>
              )}
              <FormControlLabel
                value="KEEP_ON_VEHICLE"
                control={<Radio />}
                label="Teile auf dem Fahrzeug lassen"
              />
            </RadioGroup>
            {retireError && (
              <Alert severity="error" sx={{ mt: 1 }}>
                {retireError}
              </Alert>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setRetireTarget(null)} disabled={isRetiring}>
              Abbrechen
            </Button>
            <Button type="submit" variant="contained" color="warning" disabled={isRetiring}>
              {isRetiring ? "Lege still..." : "Stilllegen"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog open={Boolean(replaceTarget)} onClose={() => !isReplacing && setReplaceTarget(null)} fullWidth maxWidth="sm">
        <form onSubmit={handleReplace}>
          <DialogTitle>Fahrzeug ersetzen: {replaceTarget?.licensePlate}</DialogTitle>
          <DialogContent dividers>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Das neue Fahrzeug übernimmt den kompletten Wagenbestand mit Sollmengen und offenen Fehlteilen,
              der Techniker wird auf das neue Fahrzeug umgestellt. Das alte Fahrzeug wird archiviert, nicht
              gelöscht: Seine Inventuren und Buchungen bleiben erhalten. Die Umbuchung erscheint in der
              Bewegungshistorie als „Fahrzeugwechsel“.
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Neues Kennzeichen"
                  value={replaceForm.licensePlate}
                  onChange={(e) => setReplaceForm((prev) => ({ ...prev, licensePlate: e.target.value }))}
                  fullWidth
                  required
                  autoFocus
                  inputProps={{ style: { textTransform: "uppercase" } }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Beschreibung"
                  value={replaceForm.description}
                  onChange={(e) => setReplaceForm((prev) => ({ ...prev, description: e.target.value }))}
                  fullWidth
                  required
                />
              </Grid>
              {replaceError && (
                <Grid item xs={12}>
                  <Alert severity="error">{replaceError}</Alert>
                </Grid>
              )}
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setReplaceTarget(null)} disabled={isReplacing}>
              Abbrechen
            </Button>
            <Button type="submit" variant="contained" disabled={isReplacing}>
              {isReplacing ? "Ersetze..." : "Ersetzen und Bestand umbuchen"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <form onSubmit={handleSubmit}>
          <DialogTitle>
            {editingId ? "Fahrzeug bearbeiten" : "Neues Fahrzeug anlegen"}
          </DialogTitle>
          <DialogContent dividers>
            <Grid container spacing={2} sx={{ mt: 0.5 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Kennzeichen"
                  name="licensePlate"
                  value={form.licensePlate}
                  onChange={handleChange}
                  fullWidth
                  required
                  inputProps={{ style: { textTransform: "uppercase" } }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Beschreibung"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  fullWidth
                  required
                />
              </Grid>
              {isSuperAdmin && !editingId && (
                <Grid item xs={12} sm={6}>
                  <TextField
                    select
                    label="Niederlassung"
                    value={form.branchId ?? ""}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, branchId: e.target.value || undefined }))
                    }
                    fullWidth
                    required
                  >
                    {branches.map((b) => (
                      <MenuItem key={b.id} value={b.id}>
                        {b.name}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
              )}
              {error && (
                <Grid item xs={12}>
                  <Alert severity="error">{error}</Alert>
                </Grid>
              )}
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose} disabled={isSubmitting}>
              Abbrechen
            </Button>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              Speichern
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Fahrzeug löschen</DialogTitle>
        <DialogContent dividers>
          Möchtest du dieses Fahrzeug wirklich entfernen? Dabei gehen sein Bestand und seine
          Inventur-Zuordnung verloren. Bekommt ein Techniker ein neues Fahrzeug, nutze stattdessen
          „Fahrzeug ersetzen“.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Abbrechen</Button>
          <Button color="error" variant="contained" onClick={handleConfirmDelete}>
            Löschen
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default VehiclesPage;
