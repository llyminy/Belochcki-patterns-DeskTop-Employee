import { useEffect, useState } from "react";
import { Box, Typography, TextField } from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import DataTable from "../../entities/DataTable";
import type { ClientCredit, CreditOperation } from "../../types/Credit";

import { apiRequest } from "../../shared/api/ApiClient";
import { SERVICES } from "../../types/Services";

export default function CreditDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [credit, setCredit] = useState<ClientCredit | null>(null);
  const [rating, setRating] = useState<number | null>(null);
  const [operations, setOperations] = useState<CreditOperation[]>([]);

  useEffect(() => {
    if (!id) return;

    const load = async () => {
      try {
        const creditData = await apiRequest<ClientCredit>(
          SERVICES.CREDITS,
          `/credits/${id}`
        );

        setCredit(creditData);

        const ratingData = await apiRequest<number>(
          SERVICES.CREDITS,
          `/credits/${creditData.clientId}/rating`
        );

        setRating(ratingData);

        const ops = await apiRequest<CreditOperation[]>(
          SERVICES.CREDITS,
          `/credits/${id}/operations`
        );

        setOperations(ops);
      } catch (err: any) {
        const status = err?.status;

        if (status === 401) {
          navigate("/login");
          return;
        }

        if (status === 503) {
          console.warn("CREDITS circuit open");
          return;
        }

        console.error("CreditDetailPage error:", err);
      }
    };

    load();
  }, [id]);

  if (!credit) return <Typography>Loading...</Typography>;

  const operationColumns = [
    { field: "operationType", label: "Type" },
    { field: "amount", label: "Amount" },
    { field: "date", label: "Date" },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 2 }}>
        Credit Details
      </Typography>

      <Box sx={{ maxWidth: 400 }}>
        <TextField label="ID" value={credit.id} fullWidth sx={{ mb: 2 }} />
        <TextField label="Client ID" value={credit.clientId} fullWidth sx={{ mb: 2 }} />
        <TextField label="Amount" value={credit.creditAmount} fullWidth sx={{ mb: 2 }} />
        <TextField label="Debt" value={credit.debtAmount} fullWidth sx={{ mb: 2 }} />
        <TextField label="Status" value={credit.creditStatus} fullWidth sx={{ mb: 2 }} />
        <TextField label="CreditTariffId" value={credit.creditTariffId} fullWidth sx={{ mb: 2 }} />
        <TextField label="IssueDate" value={credit.issueDate} fullWidth sx={{ mb: 2 }} />
        <TextField label="IssueTime" value={credit.issueTime} fullWidth sx={{ mb: 2 }} />
        <TextField label="LastPaymentDate" value={credit.lastPaymentDate} fullWidth sx={{ mb: 2 }} />
        <TextField label="Credit Rating" value={rating ?? ""} fullWidth sx={{ mb: 2 }} />
      </Box>

      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        Operations History
      </Typography>

      <DataTable data={operations} columns={operationColumns} />
    </Box>
  );
}