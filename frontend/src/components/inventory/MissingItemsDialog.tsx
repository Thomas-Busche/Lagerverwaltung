import React, { useMemo, useState } from "react";
import {
  Box,
  Button,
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
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { FileDownload as DownloadIcon } from "@mui/icons-material";

/** One item that has stock in the user's scope but no inventory line yet. */
export interface MissingItemRow {
  key: string;
  itemCode: string;
  itemDescription: string;
  itemDescriptionSecondary?: string | null;
  manufacturer?: string | null;
  productGroup?: string | null;
  /** Storage place: warehouse/shelf name or vehicle license plate. */
  stockPlace: string;
  stockQuantity: number;
}

interface MissingItemsDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  items: MissingItemRow[];
  /** Used for the CSV file name, e.g. the user's name. */
  exportName: string;
}

const CSV_HEADERS = ["Lagerort", "Artikelnummer", "Bezeichnung", "Bezeichnung 2", "Hersteller", "Warengruppe", "Bestand"];

// Prevents spreadsheet formula injection and keeps semicolons/quotes inside one cell.
const toCsvCell = (value: string | number | null | undefined): string => {
  const text = value === null || value === undefined ? "" : String(value);
  const safeText = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
};

const toFileNamePart = (value: string) => value.replace(/[^a-zA-Z0-9äöüÄÖÜß_-]+/g, "_").replace(/^_+|_+$/g, "") || "export";

export const sortMissingItems = (items: MissingItemRow[]) =>
  [...items].sort(
    (a, b) =>
      a.stockPlace.localeCompare(b.stockPlace, "de", { sensitivity: "base" }) ||
      a.itemCode.localeCompare(b.itemCode, "de", { sensitivity: "base", numeric: true }),
  );

const downloadMissingItemsCsv = (items: MissingItemRow[], exportName: string) => {
  const rows = items.map((item) =>
    [
      item.stockPlace,
      item.itemCode,
      item.itemDescription,
      item.itemDescriptionSecondary,
      item.manufacturer,
      item.productGroup,
      item.stockQuantity,
    ]
      .map(toCsvCell)
      .join(";"),
  );
  // BOM so that Excel opens umlauts correctly
  const csv = "﻿" + [CSV_HEADERS.map(toCsvCell).join(";"), ...rows].join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `inventur_fehlende_artikel_${toFileNamePart(exportName)}_${new Date().toISOString().split("T")[0]}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

const MissingItemsDialog = ({ open, onClose, title, items, exportName }: MissingItemsDialogProps) => {
  const theme = useTheme();
  const isMobileView = useMediaQuery(theme.breakpoints.down("sm"));
  const [search, setSearch] = useState("");

  const sortedItems = useMemo(() => sortMissingItems(items), [items]);
  const visibleItems = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return sortedItems;
    return sortedItems.filter((item) =>
      [item.stockPlace, item.itemCode, item.itemDescription, item.itemDescriptionSecondary, item.manufacturer, item.productGroup]
        .some((value) => value?.toLowerCase().includes(term)),
    );
  }, [sortedItems, search]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth fullScreen={isMobileView}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary">
            Artikel mit Bestand in diesem Bereich, die in der Inventur noch nicht erfasst wurden. Beim Buchen bleibt
            ihr Bestand unverändert.
          </Typography>
          <TextField
            size="small"
            label="Suchen (Lagerort, Artikel, Hersteller …)"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          {visibleItems.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
              {items.length === 0 ? "Keine fehlenden Artikel." : "Keine Treffer."}
            </Typography>
          ) : (
            <TableContainer sx={{ maxHeight: isMobileView ? undefined : "60vh" }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>Lagerort</TableCell>
                    <TableCell>Artikelnummer</TableCell>
                    <TableCell>Bezeichnung</TableCell>
                    <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>Hersteller</TableCell>
                    <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>Warengruppe</TableCell>
                    <TableCell align="right">Bestand</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visibleItems.map((item) => (
                    <TableRow key={item.key} hover>
                      <TableCell>{item.stockPlace}</TableCell>
                      <TableCell sx={{ fontWeight: 600, whiteSpace: "nowrap" }}>{item.itemCode}</TableCell>
                      <TableCell>
                        {item.itemDescription}
                        {item.itemDescriptionSecondary && (
                          <Typography variant="caption" color="text.secondary" display="block">
                            {item.itemDescriptionSecondary}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>{item.manufacturer}</TableCell>
                      <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>{item.productGroup}</TableCell>
                      <TableCell align="right">{item.stockQuantity}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="body2" color="text.secondary">
            {visibleItems.length === items.length
              ? `${items.length} Artikel`
              : `${visibleItems.length} von ${items.length} Artikeln`}
          </Typography>
        </Box>
        <Button
          startIcon={<DownloadIcon />}
          onClick={() => downloadMissingItemsCsv(visibleItems, exportName)}
          disabled={visibleItems.length === 0}
        >
          Als CSV exportieren
        </Button>
        <Button variant="contained" onClick={onClose}>
          Schließen
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default MissingItemsDialog;
