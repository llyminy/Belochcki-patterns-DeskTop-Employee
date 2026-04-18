import { useEffect, useState } from "react";
import { Box, Typography, TextField } from "@mui/material";
import { useParams } from "react-router-dom";

import { apiRequest } from "../../shared/api/ApiClient";
import { SERVICES } from "../../types/Services";
import type { CreditTariff } from "../../types/CreditTariff";

export default function CreditTariffDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [tariff, setTariff] = useState<CreditTariff | null>(null);

  const load = async () => {
    try {
      if (!id) return;

      const data = await apiRequest<CreditTariff>(
        SERVICES.CREDITS,
        `/credit-tariffs/${id}`
      );

      setTariff(data);
    } catch (err: any) {
      if (err?.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (err?.status === 503) {
        console.warn("CREDITS service circuit open");
        return;
      }

      console.error("CreditTariffDetailPage error:", err);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  if (!tariff) return <Typography>Loading...</Typography>;

  return (
    <Box sx={{ p: 3, maxWidth: 400 }}>
      <Typography variant="h4" sx={{ mb: 2 }}>
        Credit Tariff Details
      </Typography>

      <TextField label="ID" value={tariff.id} fullWidth sx={{ mb: 2 }} />
      <TextField label="Name" value={tariff.name} fullWidth sx={{ mb: 2 }} />
      <TextField label="Description" value={tariff.description} fullWidth sx={{ mb: 2 }} />
      <TextField label="Amount From" value={tariff.amountFrom} fullWidth sx={{ mb: 2 }} />
      <TextField label="Amount To" value={tariff.amountTo} fullWidth sx={{ mb: 2 }} />
      <TextField label="Interest Rate" value={tariff.interestRate} fullWidth sx={{ mb: 2 }} />
    </Box>
  );
}