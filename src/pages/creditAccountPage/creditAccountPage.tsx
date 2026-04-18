import { useEffect, useState } from "react";
import { useNavigate, Link, useParams } from "react-router-dom";
import { Box, Grid, Typography } from "@mui/material";
import type { Account } from "../../shared/api/account/accounts";
import { CreditAccountCard } from "../../entities/account/accountCard";

import { apiRequest } from "../../shared/api/ApiClient";
import { SERVICES } from "../../types/Services";

export const CreditAccountPage = () => {
  const [creditAccount, setCreditAccount] = useState<Account | null>(null);

  const { accountId, clientId } = useParams();
  const navigate = useNavigate();

  localStorage.setItem("clientID", clientId || "");

  const loadCreditAccount = async () => {
    try {
      if (!accountId) return;

      const data = await apiRequest<Account>(
        SERVICES.CREDITS,
        `/accounts/${accountId}`
      );

      setCreditAccount(data);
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

      console.error("CreditAccountPage error:", err);
    }
  };

  useEffect(() => {
    loadCreditAccount();
  }, [accountId]);

  return (
    <Box sx={{ display: "flex", gap: 2, alignItems: "center", flexDirection: "column", width: "70%" }}>
      <Link to="/accounts">← Вернутся к всем счетам</Link>

      <Box sx={{ p: 4, display: "flex", flexDirection: "row" }}>
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 9 }}>
            <Box sx={{ display: "flex", flexDirection: "column", minHeight: 600 }}>
              <Box sx={{ flex: 1 }}>
                {!creditAccount ? (
                  <Typography sx={{ textAlign: "center", mt: 4 }}>
                    Загрузка...
                  </Typography>
                ) : (
                  <CreditAccountCard account={creditAccount} />
                )}
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};