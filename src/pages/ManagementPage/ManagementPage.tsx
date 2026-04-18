import { useEffect, useState } from "react";
import { Box, Typography, TextField, MenuItem, Button, Paper, Grid, Divider } from "@mui/material";
import { useNavigate } from "react-router-dom";

import { apiRequest } from "../../shared/api/ApiClient";
import { SERVICES } from "../../types/Services";

import DataTable from "../../entities/DataTable";
import UserForm from "../../entities/UserForm";

export default function ManagementPage() {
  const [type, setType] = useState<"clients" | "employees">("clients");
  const [data, setData] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [creating, setCreating] = useState(false);

  const navigate = useNavigate();

  const load = async () => {
    try {
      const res = await apiRequest<any[]>(
        SERVICES.CORE,
        `/users/${type}`
      );
      setData(res);
    } catch (err: any) {
      if (err?.status === 401) navigate("/login");
      else console.error(err);
    }
  };

  useEffect(() => {
    load();
  }, [type]);

  const filtered = data.filter((u) =>
    u.login.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async (user: any) => {
    try {
      if (creating) {
        await apiRequest(
          SERVICES.CORE,
          `/users/${type}`,
          {
            method: "POST",
            body: user,
          }
        );
      } else {
        await apiRequest(
          SERVICES.CORE,
          `/users/${type}/${user.id}`,
          {
            method: "PUT",
            body: user,
          }
        );
      }

      setCreating(false);
      setEditingUser(null);
      load();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <Box sx={{ maxWidth: 1400, mx: "auto", p: 3 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5">Управление</Typography>

        <Divider sx={{ my: 2 }} />
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, lg: 8 }}>
            <TextField
              select
              value={type}
              onChange={(e) => setType(e.target.value as any)}
            >
              <MenuItem value="clients">Clients</MenuItem>
              <MenuItem value="employees">Employees</MenuItem>
            </TextField>
          </Grid>

            <Grid size={{ xs: 12, lg: 8 }}>
            <TextField
              label="Поиск"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Grid>

          <Grid size={{ xs: 12, lg: 8 }}>
            <Button variant="contained" onClick={() => setCreating(true)}>
              Создать
            </Button>
          </Grid>
        </Grid>

        <Divider sx={{ my: 2 }} />

        {creating || editingUser ? (
          <UserForm
            type={type}
            initialData={editingUser || undefined}
            onCancel={() => {
              setCreating(false);
              setEditingUser(null);
            }}
            onSubmit={handleSubmit}
          />
        ) : null}

        <DataTable
          data={filtered}
          columns={[
            { field: "id", label: "ID" },
            { field: "name", label: "Имя" },
            { field: "login", label: "Логин" },
            { field: "status", label: "Статус" },
            { field: "creditRating", label: "Кредитный рейтинг" }
          ]}
          onDelete={(id: string) =>
            apiRequest(SERVICES.CORE, `/users/${type}/${id}`, {method: "DELETE",}).then(load)
          }
          onRowClick={(user: any) =>
            navigate(`/user/${type}/${user.id}`)
          }
          onEdit={(user: any) => {
            setEditingUser(user);
            setCreating(false);
          }}
        />
      </Paper>
    </Box>
  );
}