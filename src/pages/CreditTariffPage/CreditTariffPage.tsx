import { useEffect, useState } from "react";
import { Box, Typography, TextField, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

import { apiRequest } from "../../shared/api/ApiClient";
import { SERVICES } from "../../types/Services";
import DataTable from "../../entities/DataTable";
import CreditTariffForm from "../../entities/creditTariff/CreditTariffForm";

export default function CreditTariffPage() {
  const [search, setSearch] = useState("");
  const [data, setData] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [creating, setCreating] = useState(false);

  const navigate = useNavigate();

  const load = async () => {
    try {
      const res = await apiRequest<any[]>(
        SERVICES.CREDITS,
        "/credit-tariffs"
      );

      setData(res);
    } catch (err: any) {
      if (err?.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (err?.status === 503) {
        console.warn("CREDITS service circuit open");
        return;
      }

      console.error("CreditTariffPage error:", err);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = data.filter((u) => {
    const s = search.toLowerCase();
    return (
      (u.id && u.id.toLowerCase().includes(s)) ||
      (u.name && u.name.toLowerCase().includes(s))
    );
  });

  const handleSubmit = async (tariff: any) => {
    try {
      if (creating) {
        await apiRequest(SERVICES.CREDITS, "/credit-tariffs", {
          method: "POST",
          body: tariff,
        });
      } else {
        await apiRequest(SERVICES.CREDITS, `/credit-tariffs/${editing.id}`, {
          method: "PUT",
          body: tariff,
        });
      }

      setCreating(false);
      setEditing(null);
      load();
    } catch (err: any) {
      if (err?.status === 503) console.warn("CREDITS circuit open");
      else console.error(err);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4">Кредитные тарифы</Typography>

      <Box sx={{ display: "flex", gap: 2, my: 2 }}>
        <TextField
          label="Поиск"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <Button variant="contained" onClick={() => setCreating(true)}>
          Создать тариф
        </Button>
      </Box>

      {(creating || editing) && (
        <CreditTariffForm
          initialData={editing || undefined}
          onSubmit={handleSubmit}
          onCancel={() => {
            setCreating(false);
            setEditing(null);
          }}
        />
      )}

      <DataTable
        data={filtered}
        columns={[
          { field: "id", label: "id" },
          { field: "name", label: "Название" },
          { field: "description", label: "Описание" },
          { field: "amountFrom", label: "Цена от" },
          { field: "amountTo", label: "Цена до" },
          { field: "interestRate", label: "Процент %" },
        ]}
        onEdit={(row) => setEditing(row)}
        onDelete={(id) =>
          apiRequest(SERVICES.CREDITS, `/credit-tariffs/${id}`, {
            method: "DELETE",
          }).then(load)
        }
        onRowClick={(row) => navigate(`/credit-tariffs/${row.id}`)}
      />
    </Box>
  );
}