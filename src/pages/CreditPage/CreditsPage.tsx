import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import DataTable from "../../entities/DataTable";
import { useNavigate } from "react-router-dom";
import type { ClientCredit } from "../../types/Credit";

import { apiRequest } from "../../shared/api/ApiClient";
import { SERVICES } from "../../types/Services";

export default function CreditsPage() {
  const [data, setData] = useState<ClientCredit[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const result = await apiRequest<ClientCredit[]>(
          SERVICES.CREDITS,
          `/credits`
        );

        setData(result);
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

        console.error("CreditsPage error:", err);
      }
    };

    load();
  }, []);

  const columns = [
    { field: "id", label: "ID" },
    { field: "clientId", label: "Клиент" },
    { field: "creditAmount", label: "Сумма" },
    { field: "debtAmount", label: "Задолженность" },
    { field: "creditStatus", label: "Статус" },
    { field: "creditTariffId", label: "ID Тарифа" },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4">Кредиты</Typography>

      <DataTable
        data={data}
        columns={columns}
        onRowClick={(row) => navigate(`/credit/${row.id}`)}
      />
    </Box>
  );
}