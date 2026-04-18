import { useCallback, useEffect, useState } from "react";
import { useNavigate, Link, useParams } from "react-router-dom";
import { Box, Grid, Typography, Paper, Divider } from "@mui/material";

import type { Account } from "../../shared/api/account/accounts";
import type { AccountOperation } from "../../shared/api/account/accountOperations";

import { apiRequest } from "../../shared/api/ApiClient";
import { SERVICES } from "../../types/Services";

import { AccountCard } from "../../entities/account/accountCard";
import { AccountOperationsList } from "../../entities/account/accountOperationsList";

export const DebitAccountPage = () => {
  const [debitAccount, setDebitAccount] = useState<Account | null>(null);
  const [operations, setOperations] = useState<AccountOperation[]>([]);

  const { accountId, clientId } = useParams();
  const navigate = useNavigate();

  const loadDebitAccount = useCallback(async () => {
    try {
      if (!accountId) return;

      const data = await apiRequest<Account>(
        SERVICES.CORE,
        `/accounts/debit/${accountId}`
      );

      setDebitAccount(data);
    } catch (err: any) {
      if (err?.status === 401) navigate("/login");
      else console.error("Debit account error:", err);
    }
  }, [accountId, navigate]);

  const loadOperations = useCallback(async () => {
    try {
      if (!accountId) return;

      const data = await apiRequest<{ content: AccountOperation[] }>(
        SERVICES.CORE,
        `/accounts/debit/${accountId}/operations?page=1&size=20`
      );

      setOperations(data?.content ?? []);
    } catch (err: any) {
      if (err?.status === 401) navigate("/login");
      else console.error("Operations error:", err);
    }
  }, [accountId, navigate]);

  const reload = useCallback(async () => {
    await Promise.all([loadDebitAccount(), loadOperations()]);
  }, [loadDebitAccount, loadOperations]);

  useEffect(() => {
    reload();
  }, [reload]);

  return (
    <Box sx={{ maxWidth: 1400, mx: "auto", p: 3 }}>
      <Paper sx={{ p: 3 }}>
        <Typography>
          <Link to="/accounts">← Вернуться ко всем счетам</Link>
        </Typography>

        <Divider sx={{ my: 2 }} />

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, lg: 8 }}>
            {!debitAccount ? (
              <Typography>Загрузка...</Typography>
            ) : (
              <>
                <AccountCard account={debitAccount} />
                <AccountOperationsList operations={operations} />
              </>
            )}
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};