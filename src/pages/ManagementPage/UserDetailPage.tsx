import { useEffect, useState } from "react";
import { Box, Typography, TextField, Paper, Divider } from "@mui/material";
import { useParams } from "react-router-dom";

import { apiRequest } from "../../shared/api/ApiClient";
import { SERVICES } from "../../types/Services";

import type { User } from "../../types/User";

export default function UserDetailPage() {
  const { type, id } = useParams<{ type: "clients" | "employees"; id: string }>();

  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        if (!type || !id) return;

        const data = await apiRequest<User>(
          SERVICES.CORE,
          `/users/${type}/${id}`
        );

        setUser(data);
      } catch (err) {
        console.error(err);
      }
    };

    load();
  }, [type, id]);

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", p: 3 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5">Детали пользователя</Typography>

        <Divider sx={{ my: 2 }} />

        {!user ? (
          <Typography>Loading...</Typography>
        ) : (
          <>
            <TextField fullWidth sx={{ mb: 2 }} value={user.id} label="ID" InputProps={{ readOnly: true }} />
            <TextField fullWidth sx={{ mb: 2 }} value={user.name} label="Имя" InputProps={{ readOnly: true }} />
            <TextField fullWidth sx={{ mb: 2 }} value={user.login} label="Логин" InputProps={{ readOnly: true }} />
            <TextField fullWidth sx={{ mb: 2 }} value={user.status} label="Статус" InputProps={{ readOnly: true }} />
            <TextField fullWidth sx={{ mb: 2 }} value={user.creditRating} label="Кредитный рейтинг" InputProps={{ readOnly: true }} />
          </>
        )}
      </Paper>
    </Box>
  );
}