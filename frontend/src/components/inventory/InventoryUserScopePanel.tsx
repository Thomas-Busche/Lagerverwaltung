import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import {
  bookInventoryUserScope,
  fetchInventoryUserReview,
  fetchInventoryUserStatuses,
  reopenInventoryUserScope,
  type InventoryUserReviewDto,
  type InventoryUserStatusDto,
} from "../../utils/api";

import MissingItemsDialog, { type MissingItemRow } from "./MissingItemsDialog";

interface InventoryUserScopePanelProps {
  sessionId: string;
  /** Only running (DRAFT) sessions can be booked or reopened per user. */
  isSessionDraft: boolean;
  /** Called after a booking or reopen so the page can reload lines and vehicle statuses. */
  onChanged: () => void | Promise<void>;
}

const getErrorMessage = (err: unknown, fallback: string) => {
  const message = (err as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
  return typeof message === "string" ? message : fallback;
};

const formatDateTime = (value: string | null) => (value ? new Date(value).toLocaleString("de-DE") : "");

/** Status per user: not started (no positions yet), running, submitted or booked. */
const getStatusChip = (
  row: InventoryUserStatusDto,
): { label: string; color: "default" | "info" | "success"; variant: "filled" | "outlined" } => {
  if (row.status === "SUBMITTED") {
    return { label: row.bookedAt ? "Gebucht" : "Eingereicht", color: "success", variant: "filled" };
  }
  if (row.lineCount === 0) {
    return { label: "Nicht gestartet", color: "default", variant: "outlined" };
  }
  return { label: "Läuft", color: "info", variant: "filled" };
};

const describeScope = (row: InventoryUserStatusDto) =>
  [row.vehicleLabel, ...row.warehouseNames].filter(Boolean).join(", ") || "kein Bereich";

const toMissingItemRows = (review: InventoryUserReviewDto): MissingItemRow[] =>
  review.missingItems.map((item, index) => ({
    key: `${item.itemId}-${item.stockPlace}-${index}`,
    itemCode: item.itemCode,
    itemDescription: item.itemDescription,
    itemDescriptionSecondary: item.itemDescriptionSecondary,
    manufacturer: item.manufacturer,
    productGroup: item.productGroup,
    stockPlace: item.stockPlace,
    stockQuantity: item.stockQuantity,
  }));

/**
 * Manager view: progress per user (vehicle and/or warehouse) with review, booking and
 * reopening per user, so finished users can be booked while others are still counting.
 */
const InventoryUserScopePanel = ({ sessionId, isSessionDraft, onChanged }: InventoryUserScopePanelProps) => {
  const theme = useTheme();
  const isMobileView = useMediaQuery(theme.breakpoints.down("sm"));
  const [statuses, setStatuses] = useState<InventoryUserStatusDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [review, setReview] = useState<InventoryUserReviewDto | null>(null);
  const [missingItemsOpen, setMissingItemsOpen] = useState(false);
  // The missing items list opens either directly from a row or from within the review dialog.
  const [missingItemsStandalone, setMissingItemsStandalone] = useState(false);

  const loadStatuses = useCallback(async () => {
    try {
      setStatuses(await fetchInventoryUserStatuses(sessionId));
      setError(null);
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, "Status pro Benutzer konnte nicht geladen werden."));
    }
  }, [sessionId]);

  useEffect(() => {
    void loadStatuses();
  }, [loadStatuses]);

  const reviewRow = useMemo(
    () => (review ? statuses.find((row) => row.userId === review.userId) ?? null : null),
    [review, statuses],
  );
  const openDifferences = useMemo(
    () => (review?.differences ?? []).filter((difference) => (difference.openDelta ?? difference.delta) !== 0),
    [review],
  );
  const missingItemRows = useMemo(() => (review ? toMissingItemRows(review) : []), [review]);

  const openReview = async (row: InventoryUserStatusDto, showMissingItems = false) => {
    try {
      setBusyUserId(row.userId);
      const result = await fetchInventoryUserReview(sessionId, row.userId);
      setReview(result);
      setMissingItemsOpen(showMissingItems);
      setMissingItemsStandalone(showMissingItems);
      setError(null);
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, "Prüfung konnte nicht geladen werden."));
    } finally {
      setBusyUserId(null);
    }
  };

  const handleBook = async () => {
    if (!review) return;
    try {
      setBusyUserId(review.userId);
      const result = await bookInventoryUserScope(sessionId, review.userId);
      setStatuses(result.statuses);
      const limited = result.limitedItemCodes ?? [];
      const limitedText =
        limited.length > 0
          ? ` Bei ${limited.length} Artikel(n) war weniger Bestand da als ausgebucht werden sollte, Bestand auf 0 gesetzt: ${limited.join(", ")}.`
          : "";
      setNotice(
        (result.bookedLineCount > 0
          ? `${review.displayName}: ${result.bookedLineCount} Differenz(en) gebucht.`
          : `${review.displayName}: keine offenen Differenzen, als geprüft markiert.`) + limitedText,
      );
      setReview(null);
      setError(null);
      await onChanged();
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, "Buchung fehlgeschlagen. Es wurde nichts gebucht."));
    } finally {
      setBusyUserId(null);
    }
  };

  const handleReopen = async (row: InventoryUserStatusDto) => {
    if (!window.confirm(`Inventur von "${row.displayName}" wieder zur Bearbeitung freigeben?`)) return;
    try {
      setBusyUserId(row.userId);
      setStatuses(await reopenInventoryUserScope(sessionId, row.userId));
      setNotice(`${row.displayName} kann wieder zählen. Bereits gebuchte Mengen werden nicht doppelt gebucht.`);
      setError(null);
      await onChanged();
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, "Freigeben fehlgeschlagen."));
    } finally {
      setBusyUserId(null);
    }
  };

  if (statuses.length === 0 && !error) {
    return null;
  }

  return (
    <Box sx={{ mt: 2, p: 2, bgcolor: "background.default", borderRadius: 1 }}>
      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: "bold" }}>
        Status pro Mitarbeiter:
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 1 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      {notice && (
        <Alert severity="success" sx={{ mb: 1 }} onClose={() => setNotice(null)}>
          {notice}
        </Alert>
      )}
      <Stack spacing={1}>
        {statuses.map((row) => {
          const isBusy = busyUserId === row.userId;
          const isSubmitted = row.status === "SUBMITTED";
          return (
            <Box
              key={row.userId}
              sx={{
                display: "flex",
                flexDirection: { xs: "column", md: "row" },
                justifyContent: "space-between",
                alignItems: { xs: "stretch", md: "center" },
                gap: 1,
                p: 1,
                bgcolor: "background.paper",
                borderRadius: 0.5,
              }}
            >
              <Box>
                <Typography variant="body2">
                  <strong>{row.displayName}</strong> – {describeScope(row)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {row.lineCount} Positionen erfasst · {row.openDifferenceCount} offene Differenzen
                  {isSubmitted && row.submittedBy ? ` · eingereicht von ${row.submittedBy}` : ""}
                  {row.bookedAt ? ` · gebucht ${formatDateTime(row.bookedAt)}` : ""}
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                <Chip {...getStatusChip(row)} size="small" />
                <Button size="small" onClick={() => void openReview(row, true)} disabled={isBusy}>
                  Fehlende Artikel
                </Button>
                {isSessionDraft && (
                  <Button
                    size="small"
                    variant="contained"
                    color="success"
                    onClick={() => void openReview(row)}
                    disabled={isBusy || row.lineCount === 0}
                  >
                    Prüfen & buchen
                  </Button>
                )}
                {isSessionDraft && isSubmitted && (
                  <Button size="small" variant="outlined" color="warning" onClick={() => void handleReopen(row)} disabled={isBusy}>
                    Freigeben
                  </Button>
                )}
              </Stack>
            </Box>
          );
        })}
      </Stack>

      <Dialog
        open={!!review && !missingItemsOpen}
        onClose={() => setReview(null)}
        maxWidth="md"
        fullWidth
        fullScreen={isMobileView}
      >
        <DialogTitle>Prüfen & buchen: {review?.displayName}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            {reviewRow && <Typography variant="body2">Bereich: {describeScope(reviewRow)}</Typography>}
            {reviewRow?.status !== "SUBMITTED" && (
              <Alert severity="warning">
                {review?.displayName} hat noch nicht eingereicht. Nach dem Buchen kann er/sie in diesem Bereich erst
                nach einer Freigabe weiterzählen.
              </Alert>
            )}
            <Alert
              severity={missingItemRows.length > 0 ? "warning" : "success"}
              action={
                missingItemRows.length > 0 ? (
                  <Button color="inherit" size="small" onClick={() => setMissingItemsOpen(true)}>
                    Liste anzeigen
                  </Button>
                ) : undefined
              }
            >
              {missingItemRows.length > 0
                ? `${missingItemRows.length} Artikel mit Bestand wurden noch nicht gezählt. Ihr Bestand bleibt beim Buchen unverändert.`
                : "Alle Artikel mit Bestand in diesem Bereich wurden gezählt."}
            </Alert>
            {openDifferences.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                Keine offenen Differenzen. Buchen markiert diesen Mitarbeiter als geprüft.
              </Typography>
            ) : (
              <TableContainer sx={{ maxHeight: isMobileView ? undefined : "50vh" }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell>Artikel</TableCell>
                      <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>Fahrzeug</TableCell>
                      <TableCell align="right">Soll</TableCell>
                      <TableCell align="right">Gezählt</TableCell>
                      <TableCell align="right">Zu buchen</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {openDifferences.map((difference) => {
                      const deltaToBook = difference.openDelta ?? difference.delta;
                      return (
                        <TableRow key={difference.lineId}>
                          <TableCell>
                            <strong>{difference.itemCode}</strong> – {difference.itemDescription}
                          </TableCell>
                          <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>
                            {difference.vehicleLabel || "Lager"}
                          </TableCell>
                          <TableCell align="right">{difference.expectedQuantity}</TableCell>
                          <TableCell align="right">{difference.countedQuantity}</TableCell>
                          <TableCell align="right">
                            <Chip
                              size="small"
                              label={deltaToBook > 0 ? `+${deltaToBook}` : deltaToBook}
                              color={deltaToBook > 0 ? "warning" : "error"}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setReview(null)} disabled={!!busyUserId}>
            Abbrechen
          </Button>
          <Button variant="contained" color="success" onClick={() => void handleBook()} disabled={!!busyUserId}>
            {openDifferences.length > 0 ? `${openDifferences.length} Differenz(en) jetzt buchen` : "Als geprüft markieren"}
          </Button>
        </DialogActions>
      </Dialog>

      <MissingItemsDialog
        open={!!review && missingItemsOpen}
        onClose={() => {
          setMissingItemsOpen(false);
          if (missingItemsStandalone) setReview(null);
        }}
        title={`Fehlende Artikel: ${review?.displayName ?? ""}`}
        items={missingItemRows}
        exportName={review?.displayName ?? "benutzer"}
      />
    </Box>
  );
};

export default InventoryUserScopePanel;
