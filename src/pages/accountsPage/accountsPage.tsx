import { useEffect, useState } from "react";
import { Box, Grid, Pagination, Typography, Paper, Divider } from "@mui/material";
import { useNavigate } from "react-router-dom";

import type { Account, AccountsResponse } from "../../shared/api/account/accounts";
import { AccountCard, CreditAccountCard } from "../../entities/account/accountCard";

import { apiRequest } from "../../shared/api/ApiClient";
import { SERVICES } from "../../types/Services";

export const AccountsPage = () => {
  const [debitAccounts, setDebitAccounts] = useState<Account[]>([]);
  const [creditAccounts, setCreditAccounts] = useState<Account[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  const pageSize = 6;
  const navigate = useNavigate();

  const loadDebitAccounts = async () => {
    try {
      const data = await apiRequest<AccountsResponse>(
        SERVICES.CORE,
        `/accounts/debit?page=${page}&size=${pageSize}`
      );

      setDebitAccounts(data?.content ?? []);
      setTotalPages(data?.totalPages ?? 0);
    } catch (err: any) {
      if (err?.status === 401) {
        navigate("/login");
        return;
      }

      if (err?.status === 503) {
        console.warn("CORE service circuit open");
        return;
      }

      console.error("Debit accounts error:", err);
    }
  };

  const loadCreditAccounts = async () => {
    try {
      const data = await apiRequest<AccountsResponse>(
        SERVICES.CREDITS,
        `/accounts/credit`
      );

      setCreditAccounts(data?.content ?? []);
    } catch (err: any) {
      if (err?.status === 401) {
        navigate("/login");
        return;
      }

      if (err?.status === 503) {
        console.warn("CREDITS service circuit open");
        return;
      }

      console.error("Credit accounts error:", err);
    }
  };

  useEffect(() => {
    loadDebitAccounts();
    loadCreditAccounts();
  }, [page]);

  return (
    <Box sx={{ maxWidth: 1400, mx: "auto", p: 3 }}>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h5">Дебетовые счета</Typography>
            <Divider sx={{ my: 2 }} />

            {debitAccounts.map(a => (
              <AccountCard key={a.id} account={a} />
            ))}

            <Pagination
              page={page}
              count={totalPages}
              onChange={(_, v) => setPage(v)}
            />
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h5">Кредитные счета</Typography>

            {creditAccounts.map(a => (
              <CreditAccountCard key={a.id} account={a} />
            ))}
          </Paper>
        </Grid>

      </Grid>
    </Box>
  );
};