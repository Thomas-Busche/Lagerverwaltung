import React, { useEffect, useState } from "react";
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Grid,
  Skeleton,
  Typography,
} from "@mui/material";
import InventoryIcon from "@mui/icons-material/Inventory";
import AssignmentIcon from "@mui/icons-material/Assignment";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../../store/useAuthStore";
import useDashboardData from "../../store/useDashboardData";
import { isEffectivelyOffline } from "../../store/useNetworkStore";

const DashboardKpiWidget: React.FC = () => {
  const { summary, loadSummary } = useDashboardData();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const canOpenInventory = ["inventory.view", "inventory.manage", "inventory.execute"].some((permission) =>
    hasPermission(permission),
  );

  useEffect(() => {
    if (isEffectivelyOffline()) return;
    setLoading(true);
    void loadSummary().finally(() => setLoading(false));
  }, [loadSummary]);

  const tiles = [
    {
      label: "Artikel gesamt",
      value: summary.totalItems,
      icon: <InventoryIcon />,
      color: "primary.main",
      targetPath: undefined as string | undefined,
    },
    {
      label: "Offene Inventuren",
      value: summary.openInventorySessions,
      icon: <AssignmentIcon />,
      color: summary.openInventorySessions > 0 ? "info.main" : "success.main",
      targetPath: canOpenInventory ? "/inventory" : undefined,
    },
  ];

  const renderTileContent = (tile: (typeof tiles)[number]) => (
    <CardContent>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <Box sx={{ color: tile.color }}>{tile.icon}</Box>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {loading ? <Skeleton width={40} /> : tile.value}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {tile.label}
          </Typography>
        </Box>
      </Box>
    </CardContent>
  );

  return (
    <Grid container spacing={2}>
      {tiles.map((tile) => (
        <Grid item xs={12} sm={6} key={tile.label}>
          <Card>
            {tile.targetPath ? (
              <CardActionArea onClick={() => void navigate(tile.targetPath ?? "/")} aria-label={`${tile.label} öffnen`}>
                {renderTileContent(tile)}
              </CardActionArea>
            ) : (
              renderTileContent(tile)
            )}
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

export default DashboardKpiWidget;
